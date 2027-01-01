alter table public.trainer_bookings drop constraint trainer_bookings_status_check;
alter table public.trainer_bookings add constraint trainer_bookings_status_check
  check (status in ('pending','confirmed','completed','missed','cancelled'));

create table public.coaching_rates (
  package text primary key check (package in ('single','promo12')),
  price numeric(10,2) not null check (price>0)
);
insert into public.coaching_rates(package,price) values ('single',300),('promo12',2000);
alter table public.coaching_rates enable row level security;
revoke all on public.coaching_rates from public,anon,authenticated;
grant select on public.coaching_rates to authenticated;
create policy read_coaching_rates on public.coaching_rates for select to authenticated using (true);

create or replace function public.available_coach_slots(p_coach uuid,p_day date)
returns table (starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select (p_day + point.start_time) at time zone 'Asia/Manila'
  from public.coaches c cross join generate_series(6,20,2) as hours(hour)
  cross join lateral (select make_time(hours.hour,0,0) as start_time) point
  where auth.uid() is not null and c.id=p_coach and c.is_available
    and not exists (select 1 from private.coach_unavailable_days d where d.coach_id=c.id and d.day=p_day)
    and ((p_day + point.start_time) at time zone 'Asia/Manila') > now()
    and not private.coach_slot_is_taken(c.id,p_day,point.start_time,point.start_time+interval '2 hours',now())
  order by point.start_time;
$$;

create or replace function public.request_coaching(p_request_id uuid,p_coach uuid,p_package text,p_starts timestamptz[])
returns public.training_requests language plpgsql security definer set search_path = '' as $$
declare
  customer uuid := auth.uid();
  req public.training_requests;
  item timestamp;
  last_start timestamp;
  slots timestamptz[];
  submitted timestamptz;
  coach_available boolean;
  rate numeric(10,2);
begin
  if customer is null then raise exception 'Sign in to book a coach' using errcode='42501'; end if;
  if p_package is null or p_package not in ('single','promo12')
     or cardinality(p_starts) is distinct from (case when p_package='single' then 1 else 12 end)
     or array_ndims(p_starts) is distinct from 1 or array_position(p_starts,null) is not null then
    raise exception 'Choose every session time for this package' using errcode='22023';
  end if;
  select array_agg(slot order by slot) into slots from unnest(p_starts) as slot;
  perform 1 from public.users where id=customer for update;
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
    if item::time < time '06:00' or item::time > time '20:00' or item <> date_trunc('hour',item)
      or mod(extract(hour from item)::integer,2) <> 0
      or (item at time zone 'Asia/Manila') <= submitted
      or item < last_start + interval '2 hours' then
      raise exception 'Choose distinct two-hour sessions starting every two hours from 6 AM to 8 PM Manila time' using errcode='22023';
    end if;
    if exists (select 1 from private.coach_unavailable_days d where d.coach_id=p_coach and d.day=item::date)
      or private.coach_slot_is_taken(p_coach,item::date,item::time,item::time+interval '2 hours',submitted) then
      raise exception 'One or more sessions are already reserved or unavailable' using errcode='P0001';
    end if;
    last_start := item;
    if exists (
      select 1 from public.trainer_bookings b
      left join public.training_requests r on r.id=b.training_request_id
      where b.member_id=customer and b.booking_date=item::date and b.status not in ('cancelled','missed')
        and b.start_time < item::time + interval '2 hours' and b.end_time > item::time
        and (r.id is null or r.approved_at is not null or (r.rejected_at is null and r.hold_until > submitted))
    ) then raise exception 'This time overlaps another appointment on your account' using errcode='P0001'; end if;
  end loop;

  select price into rate from public.coaching_rates where package=p_package;
  if not found then raise exception 'This training package is unavailable' using errcode='P0001'; end if;
  insert into public.training_requests (id,user_id,coach_id,package,price,created_at,hold_until)
  values (p_request_id,customer,p_coach,p_package,rate,
    submitted,submitted+interval '1 hour') returning * into req;
  insert into public.trainer_bookings (trainer_id,member_id,booking_date,start_time,end_time,status,training_request_id)
  select p_coach,customer,slot::date,slot::time,slot::time+interval '2 hours','pending',req.id
  from (select timezone('Asia/Manila',start_at) as slot from unnest(slots) as start_at) times;
  return req;
end;
$$;

create or replace function public.respond_to_coaching(p_request_id uuid,p_accept boolean)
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
    if exists (select 1 from public.trainer_bookings b where b.training_request_id=req.id
      and ((b.booking_date+b.start_time) at time zone 'Asia/Manila') <= checked_at) then
      raise exception 'The first session has already started' using errcode='P0001';
    end if;
    update public.training_requests set coach_accepted_at=coalesce(coach_accepted_at,checked_at)
    where id=req.id returning * into req;
  else
    update public.training_requests set rejected_at=checked_at where id=req.id returning * into req;
    update public.trainer_bookings set status='cancelled' where training_request_id=req.id;
  end if;
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'coaching_schedule',req.id,case when p_accept then 'accepted' else 'declined' end);
  return req;
end;
$$;

create or replace function public.approve_coaching_payment(p_request_id uuid)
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
  if req.rejected_at is not null or req.hold_until <= checked_at or exists (
    select 1 from public.trainer_bookings b where b.training_request_id=req.id
      and ((b.booking_date+b.start_time) at time zone 'Asia/Manila') <= checked_at
  ) then
    raise exception 'The reservation expired or was rejected' using errcode='P0001';
  end if;
  if req.coach_accepted_at is null then raise exception 'Wait for coach approval before collecting payment' using errcode='P0001'; end if;
  update public.training_requests set approved_at=checked_at,approved_by=auth.uid()
  where id=req.id returning * into req;
  update public.trainer_bookings set status='confirmed' where training_request_id=req.id;
  insert into public.finance_transactions (type,category,amount,description,reference_id,transaction_date,recorded_by)
  values ('inflow','personal_training',req.price,'Personal training',req.id,private.manila_date(checked_at),auth.uid());
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'coaching_payment',req.id,'approved');
  return req;
end;
$$;

create or replace function public.set_coach_day_available(p_day date,p_available boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare coach uuid := private.current_coach_id();
begin
  if coach is null then raise exception 'Coach access required' using errcode='42501'; end if;
  if p_day < private.manila_date(now()) then raise exception 'Choose today or a future date' using errcode='22023'; end if;
  perform 1 from public.coaches where id=coach for update;
  if p_available then
    delete from private.coach_unavailable_days where coach_id=coach and day=p_day;
  else
    if private.coach_slot_is_taken(coach,p_day,time '00:00',time '24:00',clock_timestamp()) then
      raise exception 'This day has a reservation or active hold' using errcode='P0001';
    end if;
    insert into private.coach_unavailable_days (coach_id,day) values (coach,p_day) on conflict do nothing;
  end if;
  if found then
    insert into private.operation_audit(actor_id,action,record_id,result)
    values (auth.uid(),'coach_availability',coach,p_day::text||case when p_available then ' open' else ' blocked' end);
  end if;
end;
$$;

create function public.record_coaching_attendance(p_booking_id uuid,p_attended boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare
  booking public.trainer_bookings;
  outcome text := case when p_attended then 'completed' else 'missed' end;
begin
  if p_attended is null then raise exception 'Choose an outcome' using errcode='22023'; end if;
  select * into booking from public.trainer_bookings
  where id=p_booking_id and trainer_id=private.current_coach_id() for update;
  if not found then raise exception 'Only the assigned coach can record attendance' using errcode='42501'; end if;
  if booking.status=outcome then return outcome; end if;
  if booking.status<>'confirmed' or ((booking.booking_date+booking.end_time) at time zone 'Asia/Manila') > clock_timestamp() then
    raise exception 'Attendance can only be recorded after a confirmed session ends' using errcode='P0001';
  end if;
  update public.trainer_bookings set status=outcome where id=booking.id;
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'coaching_attendance',booking.id,outcome);
  return outcome;
end;
$$;
revoke execute on function public.record_coaching_attendance(uuid,boolean) from public,anon,service_role;
grant execute on function public.record_coaching_attendance(uuid,boolean) to authenticated;

create function public.coach_open_days(p_coach uuid,p_month date)
returns table(day date,open_slots bigint)
language sql stable security definer set search_path = '' as $$
  select d.day::date,count(s.starts_at)
  from generate_series(date_trunc('month',p_month::timestamp),
    date_trunc('month',p_month::timestamp)+interval '1 month - 1 day',interval '1 day') d(day)
  left join lateral public.available_coach_slots(p_coach,d.day::date) s on true
  where auth.uid() is not null
  group by d.day;
$$;
revoke execute on function public.coach_open_days(uuid,date) from public,anon,service_role;
grant execute on function public.coach_open_days(uuid,date) to authenticated;

create function public.coach_client_names()
returns table (request_id uuid,client_name text)
language sql stable security definer set search_path = '' as $$
  select r.id,u.full_name
  from public.training_requests r join public.users u on u.id=r.user_id
  where r.coach_id=(select private.current_coach_id()) and r.rejected_at is null
    and (r.approved_at is not null or r.hold_until>now())
  order by r.created_at desc limit 30;
$$;
revoke execute on function public.coach_client_names() from public,anon,service_role;
grant execute on function public.coach_client_names() to authenticated;

create function public.my_coach_blocked_days(p_month date)
returns table(day date)
language sql stable security definer set search_path = '' as $$
  select d.day from private.coach_unavailable_days d
  where d.coach_id=(select private.current_coach_id())
    and d.day>=date_trunc('month',p_month::timestamp)::date
    and d.day<(date_trunc('month',p_month::timestamp)+interval '1 month')::date;
$$;
revoke execute on function public.my_coach_blocked_days(date) from public,anon,service_role;
grant execute on function public.my_coach_blocked_days(date) to authenticated;
