alter table public.membership_plans add column kind text
  check (kind in ('daily', 'monthly', 'annual'));
update public.membership_plans set kind = case
  when code in ('daily-student', 'daily-regular') then 'daily'
  when code in ('monthly-student', 'monthly-regular') then 'monthly'
  when code = 'yearly' then 'annual'
end;

create table public.pass_requests (
  id uuid primary key,
  user_id uuid not null references public.users(id),
  plan_id integer not null references public.membership_plans(id),
  kind text not null check (kind in ('daily','monthly','annual')),
  plan_name text not null,
  price numeric(10,2) not null check (price > 0),
  created_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references public.admins(user_id),
  check ((approved_at is null) = (approved_by is null))
);
create index pass_requests_user_idx on public.pass_requests (user_id, created_at);
alter table public.pass_requests enable row level security;
revoke all on public.pass_requests from public, anon, authenticated;
grant select on public.pass_requests to authenticated;
grant select, insert, delete on public.pass_requests to service_role;
create policy read_pass_requests on public.pass_requests for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_gym_admin()));

alter table public.memberships
  add column pass_request_id uuid unique references public.pass_requests(id),
  add column renewal_day integer check (renewal_day between 1 and 31);
create unique index finance_pass_request_idx on public.finance_transactions (reference_id)
  where type = 'inflow' and category in ('membership','day_pass') and reference_id is not null;

create function private.manila_date(p_time timestamptz)
returns date language sql immutable set search_path = '' as $$
  select timezone('Asia/Manila', p_time)::date;
$$;

create function private.next_month_expiry(p_base date, p_day integer)
returns date language sql immutable set search_path = '' as $$
  select (
    date_trunc('month', p_base::timestamp) + interval '1 month'
    + (least(p_day, extract(day from date_trunc('month', p_base::timestamp) + interval '2 months - 1 day')::integer) - 1) * interval '1 day'
  )::date;
$$;

create function private.has_annual_membership(p_user uuid, p_date date)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from public.memberships m join public.membership_plans p on p.id=m.plan_id
    where m.member_id=p_user and m.status='active' and p.kind='annual'
      and p_date >= m.start_date and p_date < m.end_date
  );
$$;

create function public.request_gym_pass(p_request_id uuid, p_plan_id integer)
returns public.pass_requests language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid := auth.uid();
  plan public.membership_plans;
  request public.pass_requests;
  today date := private.manila_date(now());
begin
  if buyer is null then raise exception 'Sign in before requesting a pass' using errcode='42501'; end if;
  select * into request from public.pass_requests where id=p_request_id and user_id=buyer;
  if found then
    if request.plan_id <> p_plan_id then raise exception 'Request already used for another plan' using errcode='22023'; end if;
    return request;
  end if;
  select * into plan from public.membership_plans
  where id=p_plan_id and kind is not null and price > 0 and (available_from is null or available_from <= today);
  if not found then raise exception 'This plan is unavailable' using errcode='22023'; end if;
  if plan.kind='monthly' and not private.has_annual_membership(buyer,today) then
    raise exception 'An active annual membership is required for a monthly gym pass' using errcode='P0001';
  end if;
  insert into public.pass_requests (id,user_id,plan_id,kind,plan_name,price)
  values (p_request_id,buyer,plan.id,plan.kind,plan.name,plan.price)
  on conflict (id) do nothing;
  select * into request from public.pass_requests where id=p_request_id and user_id=buyer;
  if not found or request.plan_id <> p_plan_id then raise exception 'Request identifier is already in use' using errcode='22023'; end if;
  return request;
end;
$$;

create function public.approve_gym_pass(p_request_id uuid)
returns public.memberships language plpgsql security definer set search_path = '' as $$
declare
  request public.pass_requests;
  term public.memberships;
  previous public.memberships;
  today date := private.manila_date(now());
  starts date := today;
  expires date;
  anchor_day integer;
begin
  if not private.is_gym_admin() then raise exception 'Only the owner can approve payment' using errcode='42501'; end if;
  select * into request from public.pass_requests where id=p_request_id for update;
  if not found then raise exception 'Pass request not found' using errcode='22023'; end if;
  if request.approved_at is not null then
    select * into strict term from public.memberships where pass_request_id=request.id;
    return term;
  end if;

  perform 1 from public.users where id=request.user_id for update;
  if request.kind='monthly' and not private.has_annual_membership(request.user_id,today) then
    raise exception 'The customer needs an active annual membership' using errcode='P0001';
  end if;

  if request.kind='daily' then
    if exists (
      select 1 from public.memberships m join public.membership_plans p on p.id=m.plan_id
      where m.member_id=request.user_id and p.kind in ('daily','monthly') and m.status='active'
      and today >= m.start_date and today < m.end_date
    ) then raise exception 'The customer already has gym access today' using errcode='P0001'; end if;
    expires := today + 1;
  else
    select m.* into previous from public.memberships m join public.membership_plans p on p.id=m.plan_id
    where m.member_id=request.user_id and p.kind=request.kind and m.status='active' and m.end_date >= today
    order by m.end_date desc limit 1;
    if found then starts := previous.end_date; end if;
    if request.kind='monthly' then
      anchor_day := coalesce(previous.renewal_day, extract(day from starts)::integer);
      expires := private.next_month_expiry(starts,anchor_day);
    else
      expires := (starts + interval '1 year')::date;
      insert into public.members (user_id) values (request.user_id) on conflict do nothing;
    end if;
  end if;

  insert into public.memberships (member_id,plan_id,status,start_date,end_date,activated_by,pass_request_id,renewal_day)
  values (request.user_id,request.plan_id,'active',starts,expires,auth.uid(),request.id,anchor_day)
  returning * into term;
  insert into public.finance_transactions (type,category,amount,description,reference_id,transaction_date,recorded_by)
  values ('inflow', case when request.kind='daily' then 'day_pass' else 'membership' end,
    request.price, request.plan_name, request.id, today, auth.uid());
  update public.pass_requests set approved_at=now(), approved_by=auth.uid() where id=request.id;
  return term;
end;
$$;

create table private.member_qr_codes (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.members(user_id) on delete cascade,
  expires_at timestamptz not null,
  unique (user_id,expires_at)
);
create index member_qr_codes_expiry_idx on private.member_qr_codes (expires_at);

create function public.get_my_gym_pass()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  customer uuid := auth.uid();
  today date := private.manila_date(now());
  access_until date;
  annual_until date;
  qr_expires timestamptz;
  qr_token uuid;
begin
  if customer is null then raise exception 'Sign in to view your pass' using errcode='42501'; end if;
  select max(m.end_date) filter (where p.kind in ('daily','monthly')),
         max(m.end_date) filter (where p.kind='annual')
    into access_until, annual_until
  from public.memberships m join public.membership_plans p on p.id=m.plan_id
  where m.member_id=customer and m.status='active' and today >= m.start_date and today < m.end_date;
  if access_until is not null and annual_until is not null
      and exists (select 1 from public.members where user_id=customer) then
    qr_expires := date_trunc('hour',now(),'Asia/Manila') + interval '1 hour';
    delete from private.member_qr_codes where user_id=customer and expires_at <= now();
    insert into private.member_qr_codes (user_id,expires_at) values (customer,qr_expires)
    on conflict (user_id,expires_at) do nothing;
    select token into qr_token from private.member_qr_codes where user_id=customer and expires_at=qr_expires;
  end if;
  return jsonb_build_object('gym_access_until',access_until,'annual_membership_until',annual_until,
    'qr_token',qr_token,'qr_expires_at',qr_expires);
end;
$$;

create function public.check_in_gym_customer(p_token uuid default null, p_email text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  customer public.users;
  today date := private.manila_date(now());
  visit_time timestamptz;
  result text;
begin
  if not private.is_gym_operator() then raise exception 'Check-in requires front-desk access' using errcode='42501'; end if;
  if (p_token is null) = (nullif(btrim(p_email),'') is null) then
    raise exception 'Provide one QR code or the customer email' using errcode='22023';
  end if;
  if p_token is not null then
    select u.* into customer from private.member_qr_codes q join public.users u on u.id=q.user_id
    where q.token=p_token and q.expires_at > now();
    if not found or not private.has_annual_membership(customer.id,today) then
      return jsonb_build_object('status','invalid_qr');
    end if;
  else
    select * into customer from public.users where lower(email)=lower(btrim(p_email));
    if not found then return jsonb_build_object('status','not_found'); end if;
  end if;

  if not exists (
    select 1 from public.memberships m join public.membership_plans p on p.id=m.plan_id
    where m.member_id=customer.id and p.kind in ('daily','monthly') and m.status='active'
    and today >= m.start_date and today < m.end_date
  ) then return jsonb_build_object('status','no_active_pass','name',customer.full_name); end if;

  insert into public.check_in_logs (member_id,check_in_date,scanned_by)
  values (customer.id,today,auth.uid()) on conflict (member_id,check_in_date) do nothing
  returning checked_in_at into visit_time;
  if found then result := 'checked_in';
  else
    result := 'reentry';
    select checked_in_at into visit_time from public.check_in_logs where member_id=customer.id and check_in_date=today;
  end if;
  return jsonb_build_object('status',result,'name',customer.full_name,'checked_in_at',visit_time);
end;
$$;

revoke execute on function public.request_gym_pass(uuid,integer), public.approve_gym_pass(uuid),
  public.get_my_gym_pass(), public.check_in_gym_customer(uuid,text) from public, anon, service_role;
grant execute on function public.request_gym_pass(uuid,integer), public.approve_gym_pass(uuid),
  public.get_my_gym_pass(), public.check_in_gym_customer(uuid,text) to authenticated;

create function public.available_gym_plans()
returns setof public.membership_plans language sql stable security definer set search_path = '' as $$
  select p.* from public.membership_plans p
  where auth.uid() is not null and p.kind is not null
    and (p.available_from is null or p.available_from <= private.manila_date(now()))
    and (p.kind <> 'monthly' or private.has_annual_membership(auth.uid(), private.manila_date(now())))
  order by p.id;
$$;

revoke execute on function public.available_gym_plans() from public, anon, service_role;
grant execute on function public.available_gym_plans() to authenticated;

create table private.subscription_reminders (
  membership_id uuid primary key references public.memberships(id) on delete cascade,
  queued_at timestamptz not null default now(),
  sent_at timestamptz
);

-- Before sending, look up the destination again and ignore a reminder superseded by an approved renewal.
create function public.pending_gym_expiry_reminders()
returns table (membership_id uuid, recipient text, pass_name text, expires_on date)
language sql security definer set search_path = '' as $$
  with candidates as (
    select m.id, u.email, p.name, m.end_date
    from public.memberships m
    join public.users u on u.id=m.member_id
    join public.membership_plans p on p.id=m.plan_id
    where m.status='active' and p.kind in ('monthly','annual')
      and m.end_date = private.manila_date(now()) + 5
      and not exists (
        select 1 from public.memberships renewal
        join public.membership_plans rp on rp.id=renewal.plan_id
        where renewal.member_id=m.member_id and rp.kind=p.kind and renewal.status='active'
          and renewal.start_date=m.end_date and renewal.end_date > m.end_date
      )
  ), queued as (
    insert into private.subscription_reminders (membership_id)
    select id from candidates
    on conflict (membership_id) do update set queued_at = private.subscription_reminders.queued_at
    where private.subscription_reminders.sent_at is null
    returning private.subscription_reminders.membership_id
  )
  select c.id,c.email,c.name,c.end_date from candidates c join queued q on q.membership_id=c.id;
$$;

create function public.mark_gym_expiry_reminder_sent(p_membership_id uuid)
returns void language sql security definer set search_path = '' as $$
  update private.subscription_reminders set sent_at=now()
  where membership_id=p_membership_id and sent_at is null;
$$;

revoke execute on function public.pending_gym_expiry_reminders(), public.mark_gym_expiry_reminder_sent(uuid)
  from public, anon, authenticated;
grant execute on function public.pending_gym_expiry_reminders(), public.mark_gym_expiry_reminder_sent(uuid)
  to service_role;
