-- Monthly gym access is independent of the annual perks membership.

create or replace function public.request_gym_pass(p_request_id uuid, p_plan_id integer)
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
  insert into public.pass_requests (id,user_id,plan_id,kind,plan_name,price)
  values (p_request_id,buyer,plan.id,plan.kind,plan.name,plan.price)
  on conflict (id) do nothing;
  select * into request from public.pass_requests where id=p_request_id and user_id=buyer;
  if not found or request.plan_id <> p_plan_id then raise exception 'Request identifier is already in use' using errcode='22023'; end if;
  return request;
end;
$$;

create or replace function public.approve_gym_pass(p_request_id uuid)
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

create or replace function public.available_gym_plans()
returns setof public.membership_plans language sql stable security definer set search_path = '' as $$
  select p.* from public.membership_plans p
  where auth.uid() is not null and p.kind is not null
    and (p.available_from is null or p.available_from <= private.manila_date(now()))
  order by p.id;
$$;
