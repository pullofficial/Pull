-- pull migration 0006: enforce confirmed email addresses in database write policies.
-- Page-level checks are helpful UX, but database policies must enforce this too.

create or replace function public.current_member_email_is_confirmed()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from auth.users u
    where u.id = (select auth.uid())
      and u.email_confirmed_at is not null
  );
$function$;

revoke all on function public.current_member_email_is_confirmed() from public, anon;
grant execute on function public.current_member_email_is_confirmed() to authenticated;

drop policy if exists "members create own likes" on public.likes;
create policy "members create own likes"
on public.likes for insert to authenticated
with check (
  actor_id = (select auth.uid())
  and (select public.current_member_email_is_confirmed())
  and (select public.current_member_has_declared_18_plus())
  and exists (
    select 1 from public.profiles target
    where target.id = target_id
      and target.age_declared_at is not null
      and target.visibility = 'discoverable'
  )
  and not (select public.is_blocked_with(target_id))
);

drop policy if exists "mutual members send messages" on public.messages;
create policy "mutual members send messages"
on public.messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and (select public.current_member_email_is_confirmed())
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
