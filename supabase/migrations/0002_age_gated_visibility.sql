-- pull👙 migration 0002: enforce age-gated visibility at database level.
-- Safe to apply after 0001_initial_schema.sql.
-- No age status can be set by a browser client; only a trusted provider webhook/admin workflow may do so.

alter table public.profiles
  add constraint discoverable_profiles_must_be_age_verified
  check (
    visibility = 'hidden'
    or (visibility = 'discoverable' and age_check_status = 'verified' and age_verified_at is not null)
  );

-- Prevent likes unless both participants are age-verified and discoverable.
drop policy if exists "members create own likes" on public.likes;
create policy "members create own likes" on public.likes
 for insert to authenticated with check (
   actor_id = (select auth.uid())
   and (select public.current_member_is_age_verified())
   and exists (
     select 1 from public.profiles target
     where target.id = target_id
       and target.age_check_status = 'verified'
       and target.age_verified_at is not null
       and target.visibility = 'discoverable'
   )
   and not (select public.is_blocked_with(target_id))
 );

-- A user may only switch visibility to discoverable if the database already
-- contains a provider-attested verified age status. The CHECK constraint above
-- also enforces this for every update path.
