# Database security findings — migration review

**Status: review notes, not a penetration-test report.** Findings below come from reading the current SQL migration only. They have not been reproduced against a Supabase project.

## Finding DB-01 — block helper can be called with arbitrary account pairs (mitigation committed; verification pending)

**Severity: review required (potential privacy disclosure)**

The original migration exposed `public.is_blocked_between(user_a, user_b)`, a `SECURITY DEFINER` function with two caller-controlled UUID arguments. That design could disclose whether unrelated accounts had blocked each other. Commit `0fdc0a0` replaces it with `public.is_blocked_with(target_user)`, deriving the caller identity from `auth.uid()`.

The function is needed by row-level security policies to check both directions of a block without being restricted by blocks-table RLS. The current two-argument public function also creates an unnecessary direct-call surface.

**Current status and required verification before production**
- The migration now derives caller identity from `auth.uid()` in the replacement helper.
- Test direct RPC calls to confirm a member cannot query block relationships between two other members. The one-argument helper still returns a boolean for the caller and target, so this needs a deliberate abuse/privacy test.
- Review whether a policy-only alternative can avoid exposing the helper as a callable RPC while preserving bidirectional block enforcement.
- Verify function ownership, schema exposure, grants, default privileges and behaviour under actual Supabase roles.
- Add automated direct-RPC and RLS tests proving one member cannot query block relationships between two other members.

**Do not hot-fix the SQL by guesswork.** The replacement must be reviewed and tested against discovery and like policies in a disposable Supabase project before the migration is changed.


## Finding DB-02 — table privileges previously relied on project defaults (mitigation committed; verification pending)

**Severity: review required (least-privilege hardening)**

The initial migration enabled row-level security but did not explicitly establish a complete least-privilege table grant set. Supabase project defaults can vary by project configuration, so relying on inherited/default grants makes the intended access surface less clear.

**Mitigation**
- The migration now revokes table privileges from `anon` and `authenticated` on the four member tables, then grants only the operations needed by the current policies.
- Profile updates remain column-limited; likes and blocks allow select/insert/delete; reports allow select/insert.
- RLS remains required and is not replaced by these grants.

**Required verification**
- Apply only in a disposable test project and inspect effective grants for `anon`, `authenticated` and `service_role`.
- Exercise each allowed and denied operation through PostgREST, including direct attempts to update report status, age-check fields and another member's rows.
- Confirm the migration owner and Supabase default privileges do not reintroduce unintended access.
- Do not mark this mitigation verified until role-based tests pass.

## Additional migration review checks

These are validation requirements, not confirmed vulnerabilities:

1. Confirm table privileges explicitly match the intended RLS policies; RLS does not itself grant or revoke SQL privileges.
2. Confirm authenticated users can update only the intended profile columns through PostgREST, including attempts using alternate update paths.
3. Confirm the security-definer function owner is a restricted role and that its search path remains safe.
4. Confirm no default privileges or exposed RPCs grant unintended access to report contents or moderation data.
5. Confirm blocks suppress visibility and future interactions in every server endpoint added later, not only the current SQL policies.

## Release decision

The current migration remains a development starting point. Do not apply it to production or enable real member features until DB-01 and the additional checks are resolved and independently verified.


## Finding DB-03 — pending members could query discovery and like rows (mitigation committed; verification pending)

**Severity: high priority access-control gap**

A review of the original SELECT policies found that they restricted which profiles were returned, but did not require the requesting member to have a verified age-check status. A signed-in pending or rejected account could therefore query verified, discoverable profiles. The likes SELECT policy similarly allowed any authenticated account to read likes involving its own account, regardless of age-check status.

**Mitigation**
- The profile discovery policy now requires the requesting account to have a verified profile before returning other members' discoverable profiles. Members can still read their own profile.
- The likes SELECT policy now requires the requesting account to be age-verified.
- Table grants now also explicitly revoke privileges from PostgreSQL's PUBLIC role.

**Required verification**
- In a disposable Supabase project, test profile SELECT as pending, rejected, review-required and verified accounts.
- Test likes SELECT under the same statuses, including sent and received likes.
- Confirm a verified member can still read eligible profiles and their own sent/received likes.
- Review policy query plans and ensure the viewer profile check behaves correctly under Supabase PostgREST roles.

Do not treat this mitigation as tested until those role-based cases pass.


## Finding DB-04 — historical likes remained readable after a block (mitigation committed; verification pending)

**Severity: privacy and safety access-control gap**

The likes SELECT policy allowed a verified member to read likes they sent or received even after either member blocked the other. Although the block helper already prevented new likes and profile discovery across a block, historical like rows were not filtered by that relationship.

**Mitigation**
- The likes SELECT policy now excludes rows where the other member is blocked in either direction, using the caller-scoped block helper.

**Required verification**
- Create a like between two synthetic verified members, then block from the sender's side and confirm neither member can read the historical like.
- Repeat with the recipient blocking the sender.
- Confirm unrelated likes remain visible to their respective participants.
- Confirm reports can still be submitted when necessary despite a block, and that blocks do not erase moderation evidence.


## Finding DB-05 — profile data constraints needed tighter consistency checks (mitigation committed; verification pending)

**Severity: data integrity**

The profile schema previously allowed an age-verification timestamp to remain populated when the status was pending, rejected or review-required. It also had no database limit on the number of interests and no length/format checks for city and country code.

**Mitigation**
- The age status and timestamp must now agree: verified requires a timestamp; every non-verified status requires a null timestamp.
- Interests are limited to ten entries.
- City is limited to 80 characters.
- Country code, when present, must be two uppercase letters.

**Required verification**
- Exercise each age status/timestamp combination and confirm only valid combinations are accepted.
- Test null, valid and invalid country codes; overlong city values; and interest arrays at and above the limit.
- Confirm the trusted verifier clears the timestamp when moving an account out of verified status.
