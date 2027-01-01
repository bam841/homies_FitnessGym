alter table public.pass_requests
  add column declined_at timestamptz,
  add column hold_until timestamptz generated always as
    ((created_at at time zone 'UTC' + interval '1 hour') at time zone 'UTC') stored;

alter table public.memberships
  add column starts_at timestamptz,
  add column expires_at timestamptz,
  add constraint membership_instant_range check (
    (starts_at is null and expires_at is null) or
    (starts_at is not null and expires_at is not null and expires_at > starts_at)
  );

-- Historical terms retain their original Manila-midnight boundaries.
create function private.term_start(m public.memberships)
returns timestamptz language sql immutable set search_path = '' as $$
  select coalesce(m.starts_at, m.start_date::timestamp at time zone 'Asia/Manila');
$$;

create function private.term_end(m public.memberships)
returns timestamptz language sql immutable set search_path = '' as $$
  select coalesce(m.expires_at, m.end_date::timestamp at time zone 'Asia/Manila');
$$;

insert into public.membership_plans(code,name,duration_days,price,kind)
values ('yearly-student','Annual Club (Student)',365,850,'annual')
on conflict (code) do nothing;

create or replace function public.approve_gym_pass(p_request_id uuid)
returns public.memberships language plpgsql security definer set search_path = '' as $$
declare
  request public.pass_requests;
  term public.memberships;
  previous public.memberships;
  approved timestamptz;
  starts timestamptz;
  expires timestamptz;
  local_start timestamp;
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
  approved := clock_timestamp();
  if request.declined_at is not null or approved >= request.hold_until then
    raise exception 'This pass request is closed' using errcode='P0001';
  end if;

  select m.* into previous
  from public.memberships m join public.membership_plans p on p.id=m.plan_id
  where m.member_id=request.user_id and p.kind=request.kind and m.status='active'
    and private.term_end(m) >= approved
  order by private.term_end(m) desc limit 1;
  starts := coalesce(private.term_end(previous),approved);
  local_start := starts at time zone 'Asia/Manila';
  if request.kind='daily' then
    expires := (local_start::date + 1)::timestamp at time zone 'Asia/Manila';
  elsif request.kind='monthly' then
    anchor_day := coalesce(previous.renewal_day,extract(day from local_start)::integer);
    expires := (private.next_month_expiry(local_start::date,anchor_day) + local_start::time) at time zone 'Asia/Manila';
  else
    expires := (local_start + interval '1 year') at time zone 'Asia/Manila';
    insert into public.members (user_id) values (request.user_id) on conflict do nothing;
  end if;

  insert into public.memberships (member_id,plan_id,status,start_date,end_date,starts_at,expires_at,activated_by,pass_request_id,renewal_day)
  values (request.user_id,request.plan_id,'active',local_start::date,private.manila_date(expires),starts,expires,auth.uid(),request.id,anchor_day)
  returning * into term;
  insert into public.finance_transactions (type,category,amount,description,reference_id,transaction_date,recorded_by)
  values ('inflow',case when request.kind='daily' then 'day_pass' else 'membership' end,
    request.price,request.plan_name,request.id,private.manila_date(approved),auth.uid());
  update public.pass_requests set approved_at=approved, approved_by=auth.uid() where id=request.id;
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'pass_payment',request.id,'approved');
  return term;
end;
$$;

create function public.decline_gym_pass(p_request_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  update public.pass_requests set declined_at=clock_timestamp()
  where id=p_request_id and approved_at is null and declined_at is null and hold_until > clock_timestamp();
  if found then
    insert into private.operation_audit(actor_id,action,record_id,result)
    values (auth.uid(),'pass_request',p_request_id,'declined');
  elsif not exists (select 1 from public.pass_requests where id=p_request_id and declined_at is not null) then
    raise exception 'This pass request is closed' using errcode='P0001';
  end if;
end;
$$;
revoke execute on function public.decline_gym_pass(uuid) from public,anon,service_role;
grant execute on function public.decline_gym_pass(uuid) to authenticated;
