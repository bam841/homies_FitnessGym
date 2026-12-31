create table public.training_requests (
  id uuid primary key,
  user_id uuid not null references public.users(id),
  coach_id uuid not null references public.coaches(id),
  package text not null check (package in ('single','promo12')),
  price numeric(10,2) not null check (price > 0),
  created_at timestamptz not null,
  hold_until timestamptz not null,
  coach_accepted_at timestamptz,
  rejected_at timestamptz,
  approved_at timestamptz,
  approved_by uuid references public.admins(user_id),
  check ((approved_at is null) = (approved_by is null)),
  check (approved_at is null or (coach_accepted_at is not null and rejected_at is null))
);
create index training_requests_customer_idx on public.training_requests (user_id, created_at desc);
create index training_requests_coach_idx on public.training_requests (coach_id, created_at desc);
alter table public.training_requests enable row level security;
revoke all on public.training_requests from public, anon, authenticated;
grant select on public.training_requests to authenticated;
grant select, update, delete on public.training_requests to service_role;
create policy read_training_requests on public.training_requests for select to authenticated
  using (user_id=(select auth.uid()) or coach_id=(select private.current_coach_id()) or (select private.is_gym_admin()));

alter table public.trainer_bookings
  add column training_request_id uuid references public.training_requests(id) on delete cascade;
create index trainer_bookings_training_request_idx on public.trainer_bookings (training_request_id);
create index trainer_bookings_timeline_idx on public.trainer_bookings (trainer_id, booking_date, start_time, end_time);
create unique index finance_training_request_idx on public.finance_transactions (reference_id)
  where type='inflow' and category='personal_training' and reference_id is not null;

create table private.coach_unavailable_days (
  coach_id uuid not null references public.coaches(id) on delete cascade,
  day date not null,
  primary key (coach_id,day)
);

create function private.coach_slot_is_taken(p_coach uuid,p_day date,p_start time,p_end time,p_at timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.trainer_bookings b
    left join public.training_requests r on r.id=b.training_request_id
    where b.trainer_id=p_coach and b.booking_date=p_day and b.start_time < p_end and b.end_time > p_start
      and b.status <> 'cancelled'
      and (r.id is null or r.approved_at is not null or (r.rejected_at is null and r.hold_until > p_at))
  );
$$;

create function public.available_coach_slots(p_coach uuid,p_day date)
returns table (starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select (p_day + point.start_time) at time zone 'Asia/Manila'
  from public.coaches c cross join generate_series(6,18) as hours(hour)
  cross join lateral (select make_time(hours.hour,0,0) as start_time) point
  where auth.uid() is not null and c.id=p_coach and c.is_available
    and not exists (select 1 from private.coach_unavailable_days d where d.coach_id=c.id and d.day=p_day)
    and ((p_day + point.start_time) at time zone 'Asia/Manila') > now()
    and not private.coach_slot_is_taken(c.id,p_day,point.start_time,point.start_time+interval '2 hours',now())
  order by point.start_time;
$$;

create function public.request_coaching(p_request_id uuid,p_coach uuid,p_package text,p_starts timestamptz[])
returns public.training_requests language plpgsql security definer set search_path = '' as $$
declare
  customer uuid := auth.uid();
  req public.training_requests;
  item timestamp;
  last_start timestamp;
  slots timestamptz[];
  submitted timestamptz;
  coach_available boolean;
begin
  if customer is null then raise exception 'Sign in to book a coach' using errcode='42501'; end if;
  if p_package is null or p_package not in ('single','promo12')
     or cardinality(p_starts) is distinct from (case when p_package='single' then 1 else 12 end)
     or array_ndims(p_starts) is distinct from 1 or array_position(p_starts,null) is not null then
    raise exception 'Choose every session time for this package' using errcode='22023';
  end if;
  select array_agg(slot order by slot) into slots from unnest(p_starts) as slot;
  select is_available into coach_available from public.coaches where id=p_coach for update;
  if not found then raise exception 'Coach not found' using errcode='22023'; end if;
  select * into req from public.training_requests where id=p_request_id and user_id=customer;
  if found then
    if req.coach_id <> p_coach or req.package <> p_package or slots is distinct from (
      select array_agg((b.booking_date+b.start_time) at time zone 'Asia/Manila' order by b.booking_date,b.start_time)
      from public.trainer_bookings b where b.training_request_id=req.id
    ) then raise exception 'Request identifier was used with a different booking' using errcode='22023'; end if;
    return req;
  end if;
  if not coach_available then raise exception 'This coach is unavailable' using errcode='P0001'; end if;

  submitted := clock_timestamp();
  update public.trainer_bookings b set status='cancelled'
  from public.training_requests r
  where b.training_request_id=r.id and r.coach_id=p_coach and b.status='pending'
    and r.approved_at is null and (r.hold_until <= submitted or r.rejected_at is not null);

  foreach item in array array(select timezone('Asia/Manila',slot) from unnest(slots) as slot) loop
    if item::time < time '06:00' or item::time > time '18:00' or item <> date_trunc('hour',item)
      or (item at time zone 'Asia/Manila') <= submitted
      or item < last_start + interval '2 hours' then
      raise exception 'Choose distinct two-hour sessions that end by 8 PM Manila time' using errcode='22023';
    end if;
    if exists (select 1 from private.coach_unavailable_days d where d.coach_id=p_coach and d.day=item::date)
      or private.coach_slot_is_taken(p_coach,item::date,item::time,item::time+interval '2 hours',submitted) then
      raise exception 'One or more sessions are already reserved or unavailable' using errcode='P0001';
    end if;
    last_start := item;
  end loop;

  insert into public.training_requests (id,user_id,coach_id,package,price,created_at,hold_until)
  values (p_request_id,customer,p_coach,p_package,case when p_package='single' then 300 else 2000 end,
    submitted,least(submitted+interval '1 hour',slots[1])) returning * into req;
  insert into public.trainer_bookings (trainer_id,member_id,booking_date,start_time,end_time,status,training_request_id)
  select p_coach,customer,slot::date,slot::time,slot::time+interval '2 hours','pending',req.id
  from (select timezone('Asia/Manila',start_at) as slot from unnest(slots) as start_at) times;
  return req;
end;
$$;

create function public.respond_to_coaching(p_request_id uuid,p_accept boolean)
returns public.training_requests language plpgsql security definer set search_path = '' as $$
declare
  req public.training_requests;
  checked_at timestamptz;
begin
  perform 1 from public.coaches where id=private.current_coach_id() for update;
  select * into req from public.training_requests
    where id=p_request_id and coach_id=private.current_coach_id() for update;
  if not found then raise exception 'Only the requested coach can respond' using errcode='42501'; end if;
  checked_at := clock_timestamp();
  if req.approved_at is not null or req.rejected_at is not null or req.hold_until <= checked_at then
    raise exception 'This request is closed' using errcode='P0001';
  end if;
  if p_accept then
    update public.training_requests set coach_accepted_at=coalesce(coach_accepted_at,checked_at)
    where id=req.id returning * into req;
  else
    update public.training_requests set rejected_at=checked_at where id=req.id returning * into req;
    update public.trainer_bookings set status='cancelled' where training_request_id=req.id;
  end if;
  return req;
end;
$$;

create function public.approve_coaching_payment(p_request_id uuid)
returns public.training_requests language plpgsql security definer set search_path = '' as $$
declare
  req public.training_requests;
  checked_at timestamptz;
begin
  if not private.is_gym_admin() then raise exception 'Only the owner can confirm payment' using errcode='42501'; end if;
  perform 1 from public.coaches where id=(select coach_id from public.training_requests where id=p_request_id) for update;
  select * into req from public.training_requests where id=p_request_id for update;
  if not found then raise exception 'Training request not found' using errcode='22023'; end if;
  if req.approved_at is not null then return req; end if;
  checked_at := clock_timestamp();
  if req.rejected_at is not null or req.hold_until <= checked_at then
    raise exception 'The reservation expired or was rejected' using errcode='P0001';
  end if;
  if req.coach_accepted_at is null then raise exception 'Wait for coach approval before collecting payment' using errcode='P0001'; end if;
  update public.training_requests set approved_at=checked_at,approved_by=auth.uid()
  where id=req.id returning * into req;
  update public.trainer_bookings set status='confirmed' where training_request_id=req.id;
  insert into public.finance_transactions (type,category,amount,description,reference_id,transaction_date,recorded_by)
  values ('inflow','personal_training',req.price,'Personal training',req.id,private.manila_date(checked_at),auth.uid());
  return req;
end;
$$;

create function public.set_coach_day_available(p_day date,p_available boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare coach uuid := private.current_coach_id();
begin
  if coach is null then raise exception 'Coach access required' using errcode='42501'; end if;
  if p_day < private.manila_date(now()) then raise exception 'Choose today or a future date' using errcode='22023'; end if;
  perform 1 from public.coaches where id=coach for update;
  if p_available then
    delete from private.coach_unavailable_days where coach_id=coach and day=p_day;
  else
    if private.coach_slot_is_taken(coach,p_day,time '06:00',time '20:00',clock_timestamp()) then
      raise exception 'This day has a reservation or active hold' using errcode='P0001';
    end if;
    insert into private.coach_unavailable_days (coach_id,day) values (coach,p_day) on conflict do nothing;
  end if;
end;
$$;

revoke execute on function public.available_coach_slots(uuid,date),public.request_coaching(uuid,uuid,text,timestamptz[]),
  public.respond_to_coaching(uuid,boolean),public.approve_coaching_payment(uuid),public.set_coach_day_available(date,boolean)
  from public,anon,service_role;
grant execute on function public.available_coach_slots(uuid,date),public.request_coaching(uuid,uuid,text,timestamptz[]),
  public.respond_to_coaching(uuid,boolean),public.approve_coaching_payment(uuid),public.set_coach_day_available(date,boolean)
  to authenticated;

create table private.training_notifications (
  request_id uuid primary key references public.training_requests(id) on delete cascade,
  sent_at timestamptz not null default now()
);

create function public.pending_coach_request_notifications()
returns table (request_id uuid, recipient text, hold_until timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id,u.email,r.hold_until from public.training_requests r
  join public.coaches c on c.id=r.coach_id join public.users u on u.id=c.user_id
  where r.coach_accepted_at is null and r.rejected_at is null and r.hold_until > now()
    and not exists (select 1 from private.training_notifications n where n.request_id=r.id);
$$;

create function public.mark_coach_request_notification_sent(p_request_id uuid)
returns void language sql security definer set search_path = '' as $$
  insert into private.training_notifications (request_id)
  values (p_request_id) on conflict (request_id) do nothing;
$$;

revoke execute on function public.pending_coach_request_notifications(),public.mark_coach_request_notification_sent(uuid)
  from public,anon,authenticated;
grant execute on function public.pending_coach_request_notifications(),public.mark_coach_request_notification_sent(uuid)
  to service_role;
