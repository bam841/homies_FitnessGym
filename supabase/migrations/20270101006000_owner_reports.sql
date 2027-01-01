create function public.owner_cash_report(p_anchor date,p_period text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  first_day date;
  next_day date;
  report jsonb;
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  if p_anchor is null or p_period is null or p_period not in ('day','week','month','year') then
    raise exception 'Choose a valid reporting period' using errcode='22023';
  end if;
  first_day := date_trunc(p_period,p_anchor::timestamp)::date;
  next_day := (first_day+('1 '||p_period)::interval)::date;
  with entries as (
    select f.id,f.type,f.amount,f.description,f.transaction_date,f.created_at,
      case when r.kind='annual' then 'annual_club' else f.category end as category
    from public.finance_transactions f
    left join public.pass_requests r on r.id=f.reference_id and f.category='membership'
    where f.transaction_date>=first_day and f.transaction_date<next_day
  )
  select jsonb_build_object('from',first_day,'until',next_day,
    'inflow',coalesce(sum(amount) filter (where type='inflow'),0),
    'outflow',coalesce(sum(amount) filter (where type='outflow'),0),
    'balance',coalesce(sum(case when type='inflow' then amount else -amount end),0),
    'entries',coalesce(jsonb_agg(entries order by transaction_date desc,created_at desc,id),'[]'::jsonb))
  into report from entries;
  return report;
end;
$$;

create function public.owner_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  today date := private.manila_date(now());
begin
  if not private.is_gym_admin() then raise exception 'Owner access required' using errcode='42501'; end if;
  return jsonb_build_object(
    'visits_today',(select count(*) from public.check_in_logs where check_in_date=today),
    'pending_passes',(select count(*) from public.pass_requests where approved_at is null and declined_at is null and hold_until>now()),
    'low_stock',(select count(*) from public.inventory_items where stock_qty<=reorder_level),
    'maintenance',(select count(*) from public.equipment_items where status='maintenance'),
    'coaching_pending',(select count(*) from public.training_requests where approved_at is null and rejected_at is null and hold_until>now()),
    'cash_balance',(public.owner_cash_report(today,'month')->'balance')
  );
end;
$$;
revoke execute on function public.owner_cash_report(date,text),public.owner_overview() from public,anon,service_role;
grant execute on function public.owner_cash_report(date,text),public.owner_overview() to authenticated;
