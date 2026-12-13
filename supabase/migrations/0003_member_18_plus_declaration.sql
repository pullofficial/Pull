-- pull👙 migration 0003: replace third-party age verification with member 18+ self-declaration.
-- Members confirm they are adults; this is not independent age verification.

alter table public.profiles
  add column if not exists age_declared_at timestamptz;

alter table public.profiles
  drop constraint if exists discoverable_profiles_must_be_age_verified;

alter table public.profiles
  add constraint discoverable_profiles_must_declare_18_plus
  check (visibility = 'hidden' or age_declared_at is not null);

create or replace function public.current_member_has_declared_18_plus()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid())
      and p.age_declared_at is not null
  );
$function$;

revoke all on function public.current_member_has_declared_18_plus() from public, anon;
grant execute on function public.current_member_has_declared_18_plus() to authenticated;

drop policy if exists "members read discoverable verified profiles" on public.profiles;
create policy "members read discoverable declared adult profiles" on public.profiles
 for select to authenticated
 using (
   id = (select auth.uid())
   or (
     visibility = 'discoverable'
     and age_declared_at is not null
     and (select public.current_member_has_declared_18_plus())
     and not (select public.is_blocked_with(id))
   )
 );

drop policy if exists "owners create own profile" on public.profiles;
create policy "owners create own profile" on public.profiles
 for insert to authenticated
 with check (id = (select auth.uid()) and visibility = 'hidden');

grant update (age_declared_at) on public.profiles to authenticated;

drop policy if exists "members create own likes" on public.likes;
create policy "members create own likes" on public.likes
 for insert to authenticated with check (
   actor_id = (select auth.uid())
   and (select public.current_member_has_declared_18_plus())
   and exists (
     select 1 from public.profiles target
     where target.id = target_id
       and target.age_declared_at is not null
       and target.visibility = 'discoverable'
   )
   and not (select public.is_blocked_with(target_id))
 );

drop policy if exists "verified members view unblocked likes they sent or received" on public.likes;
create policy "declared adult members view unblocked likes they sent or received" on public.likes
 for select to authenticated using (
   (actor_id = (select auth.uid()) or target_id = (select auth.uid()))
   and (select public.current_member_has_declared_18_plus())
   and not (select public.is_blocked_with(
     case when actor_id = (select auth.uid()) then target_id else actor_id end
   ))
 );

drop policy if exists "members submit reports" on public.reports;
create policy "members submit reports" on public.reports
 for insert to authenticated with check (
   reporter_id = (select auth.uid())
   and (select public.current_member_has_declared_18_plus())
 );

create index if not exists profiles_discovery_declared_idx
 on public.profiles(country_code, intention)
 where visibility = 'discoverable' and age_declared_at is not null;
