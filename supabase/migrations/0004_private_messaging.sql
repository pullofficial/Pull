-- pull migration 0004: private one-to-one messaging for mutual likes only.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint messages_no_self_send check (sender_id <> recipient_id)
);

create index if not exists messages_sender_created_idx
  on public.messages(sender_id, created_at desc);
create index if not exists messages_recipient_created_idx
  on public.messages(recipient_id, created_at desc);

alter table public.messages enable row level security;
revoke all on public.messages from public, anon, authenticated;
grant select, insert on public.messages to authenticated;

drop policy if exists "mutual members read their messages" on public.messages;
create policy "mutual members read their messages"
on public.messages for select to authenticated
using (
  (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()))
  and exists (
    select 1 from public.likes l1
    join public.likes l2 on l2.actor_id = l1.target_id and l2.target_id = l1.actor_id
    where l1.actor_id = messages.sender_id and l1.target_id = messages.recipient_id
  )
  and not (select public.is_blocked_with(
    case when sender_id = (select auth.uid()) then recipient_id else sender_id end
  ))
);

drop policy if exists "mutual members send messages" on public.messages;
create policy "mutual members send messages"
on public.messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and (select public.current_member_has_declared_18_plus())
  and exists (
    select 1 from public.profiles p
    where p.id = recipient_id
      and p.age_declared_at is not null
      and p.visibility = 'discoverable'
  )
  and exists (
    select 1 from public.likes l1
    join public.likes l2 on l2.actor_id = l1.target_id and l2.target_id = l1.actor_id
    where l1.actor_id = sender_id and l1.target_id = recipient_id
  )
  and not (select public.is_blocked_with(recipient_id))
);
