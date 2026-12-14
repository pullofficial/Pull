-- Pull migration 0007: prevent authenticated members from reading private location columns.
-- City and country are not exposed through the public client API. Profile owners may
-- still update their own values through the existing column-level UPDATE grant.

revoke select on table public.profiles from authenticated;

grant select (
  id,
  display_name,
  bio,
  intention,
  interests,
  visibility,
  age_declared_at,
  created_at,
  updated_at
) on table public.profiles to authenticated;
