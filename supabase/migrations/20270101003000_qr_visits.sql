alter table public.check_in_logs drop constraint check_in_logs_member_id_check_in_date_key;
alter table public.check_in_logs
  add column checked_out_at timestamptz,
  add column checked_out_by uuid references public.users(id),
  add column access_type text check (access_type in ('gym','pt')),
  add constraint visit_checkout_pair check ((checked_out_at is null)=(checked_out_by is null));
-- Records predating scan-out have no access type and are historical arrivals.
create unique index check_in_logs_single_open_visit on public.check_in_logs(member_id)
  where access_type is not null and checked_out_at is null;

create table private.visit_qr_codes (
  token uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  consumed_at timestamptz
);
create unique index visit_qr_codes_current on private.visit_qr_codes(user_id,expires_at) where consumed_at is null;
create index visit_qr_codes_owner_expiry on private.visit_qr_codes(user_id,expires_at);

create or replace function public.get_my_gym_pass()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  customer uuid := auth.uid();
  observed_at timestamptz := clock_timestamp();
  access_until timestamptz;
  annual_until timestamptz;
  qr_expires timestamptz;
  qr_token uuid;
begin
  if customer is null then raise exception 'Sign in to view your pass' using errcode='42501'; end if;
  select max(private.term_end(m)) filter (where p.kind in ('daily','monthly')),
         max(private.term_end(m)) filter (where p.kind='annual')
    into access_until, annual_until
  from public.memberships m join public.membership_plans p on p.id=m.plan_id
  where m.member_id=customer and m.status='active'
    and private.term_start(m)<=observed_at and private.term_end(m)>observed_at;
  qr_expires := to_timestamp((floor(extract(epoch from observed_at)/30)+1)*30);
  delete from private.visit_qr_codes where user_id=customer and expires_at<=observed_at;
  insert into private.visit_qr_codes(user_id,expires_at) values (customer,qr_expires)
  on conflict (user_id,expires_at) where consumed_at is null
  do update set expires_at=excluded.expires_at returning token into qr_token;
  return jsonb_build_object('gym_access_until',private.manila_date(access_until),
    'annual_membership_until',private.manila_date(annual_until),
    'access_expires_at',access_until,'perks_expire_at',annual_until,
    'qr_token',qr_token,'qr_expires_at',qr_expires);
end;
$$;

create function private.visit_access(p_user uuid,p_at timestamptz)
returns text language sql stable set search_path = '' as $$
  select case
    when (p_at at time zone 'Asia/Manila')::time >= time '06:00'
      and (p_at at time zone 'Asia/Manila')::time < time '22:00'
      and exists (
        select 1 from public.memberships m join public.membership_plans p on p.id=m.plan_id
        where m.member_id=p_user and m.status='active' and p.kind in ('daily','monthly')
          and private.term_start(m)<=p_at and private.term_end(m)>p_at
      ) then 'gym'
    when exists (
      select 1 from public.trainer_bookings b join public.training_requests r on r.id=b.training_request_id
      where b.member_id=p_user and b.status='confirmed' and r.approved_at is not null
        and p_at >= ((b.booking_date+b.start_time) at time zone 'Asia/Manila') - interval '15 minutes'
        and p_at < ((b.booking_date+b.end_time) at time zone 'Asia/Manila')
    ) then 'pt'
  end;
$$;

create function public.scan_gym_visit(p_token uuid,p_checkout boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  customer uuid;
  observed_at timestamptz;
  access text;
  visit public.check_in_logs;
  customer_name text;
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if p_checkout is null then raise exception 'Choose entry or checkout' using errcode='22023'; end if;
  update private.visit_qr_codes set consumed_at=clock_timestamp()
  where token=p_token and consumed_at is null and expires_at>clock_timestamp()
  returning user_id into customer;
  if not found then return jsonb_build_object('status','invalid_qr'); end if;
  select full_name into customer_name from public.users where id=customer for update;
  observed_at := clock_timestamp();
  select * into visit from public.check_in_logs
  where member_id=customer and access_type is not null and checked_out_at is null;
  if p_checkout then
    if visit.id is null then return jsonb_build_object('status','no_open_visit','name',customer_name); end if;
    update public.check_in_logs set checked_out_at=observed_at,checked_out_by=auth.uid() where id=visit.id;
    insert into private.operation_audit(actor_id,action,record_id,result)
    values (auth.uid(),'gym_checkout',customer,'checked_out');
    return jsonb_build_object('status','checked_out','name',customer_name);
  end if;
  if visit.id is not null then return jsonb_build_object('status','already_inside','name',customer_name); end if;
  access := private.visit_access(customer,observed_at);
  if access is null then
    insert into private.operation_audit(actor_id,action,record_id,result)
    values (auth.uid(),'gym_entry',customer,'no_access');
    return jsonb_build_object('status','no_access','name',customer_name);
  end if;
  insert into public.check_in_logs(member_id,check_in_date,checked_in_at,scanned_by,access_type)
  values (customer,private.manila_date(observed_at),observed_at,auth.uid(),access);
  insert into private.operation_audit(actor_id,action,record_id,result)
  values (auth.uid(),'gym_entry',customer,access);
  return jsonb_build_object('status','checked_in','name',customer_name,'access_type',access);
end;
$$;
revoke execute on function public.check_in_gym_customer(uuid,text) from authenticated;
revoke execute on function public.scan_gym_visit(uuid,boolean) from public,anon,service_role;
grant execute on function public.scan_gym_visit(uuid,boolean) to authenticated;
