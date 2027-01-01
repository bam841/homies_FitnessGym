create table private.expiry_reminder_deliveries (
  id uuid primary key default gen_random_uuid(),
  membership_id uuid not null references public.memberships(id) on delete cascade,
  expires_at timestamptz not null,
  days_before integer not null check (days_before in (1,3)),
  sent_at timestamptz,
  unique (membership_id,expires_at,days_before)
);

create function private.due_expiry_reminders()
returns table(membership_id uuid,recipient text,pass_name text,expires_at timestamptz,days_before integer)
language sql stable set search_path = '' as $$
  select m.id,u.email,p.name,private.term_end(m),days.offset_days
  from public.memberships m
  join public.membership_plans p on p.id=m.plan_id
  join public.users u on u.id=m.member_id
  cross join (values (1),(3)) as days(offset_days)
  where m.status='active' and p.kind in ('monthly','annual') and private.term_start(m)<=now()
    and private.manila_date(private.term_end(m))=private.manila_date(now())+days.offset_days
    and not exists (
      select 1 from public.memberships next_term
      join public.membership_plans next_plan on next_plan.id=next_term.plan_id
      where next_term.member_id=m.member_id and next_plan.kind=p.kind and next_term.status='active'
        and private.term_start(next_term)=private.term_end(m)
        and private.term_end(next_term)>private.term_end(m)
    );
$$;

create function public.queue_expiry_reminders()
returns table (reminder_id uuid)
language sql security definer set search_path = '' as $$
  with due as (
    select * from private.due_expiry_reminders()
  ), queued as (
    insert into private.expiry_reminder_deliveries(membership_id,expires_at,days_before)
    select d.membership_id,d.expires_at,d.days_before from due d
    on conflict (membership_id,expires_at,days_before) do update
      set expires_at=excluded.expires_at where private.expiry_reminder_deliveries.sent_at is null
    returning id
  )
  select id from queued;
$$;

create function public.get_expiry_reminder(p_reminder_id uuid)
returns table (reminder_id uuid,recipient text,pass_name text,expires_at timestamptz,days_before integer)
language sql stable security definer set search_path = '' as $$
  select r.id,d.recipient,d.pass_name,d.expires_at,d.days_before
  from private.expiry_reminder_deliveries r join private.due_expiry_reminders() d
  on (d.membership_id,d.expires_at,d.days_before)=(r.membership_id,r.expires_at,r.days_before)
  where r.id=p_reminder_id and r.sent_at is null;
$$;

create function public.mark_expiry_reminder_sent(p_reminder_id uuid)
returns void language sql security definer set search_path = '' as $$
  update private.expiry_reminder_deliveries set sent_at=now()
  where id=p_reminder_id and sent_at is null;
$$;

revoke execute on function public.pending_gym_expiry_reminders(),public.mark_gym_expiry_reminder_sent(uuid) from service_role;
revoke execute on function public.queue_expiry_reminders(),public.get_expiry_reminder(uuid),public.mark_expiry_reminder_sent(uuid)
  from public,anon,authenticated;
grant execute on function public.queue_expiry_reminders(),public.get_expiry_reminder(uuid),public.mark_expiry_reminder_sent(uuid)
  to service_role;
