-- pull migration 0005: persist member privacy and notification preferences.
create table if not exists public.member_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  location_detail text not null default 'city'
    check (location_detail in ('country','city','none')),
  product_updates boolean not null default true,
  show_online_status boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.member_preferences enable row level security;
revoke all on public.member_preferences from public, anon, authenticated;
grant select, insert, update on public.member_preferences to authenticated;

drop policy if exists "members read own preferences" on public.member_preferences;
create policy "members read own preferences"
on public.member_preferences for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "members create own preferences" on public.member_preferences;
create policy "members create own preferences"
on public.member_preferences for insert to authenticated
with check (user_id = (select auth.uid()));

drop policy if exists "members update own preferences" on public.member_preferences;
create policy "members update own preferences"
on public.member_preferences for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
