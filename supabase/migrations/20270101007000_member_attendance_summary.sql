create function public.my_attendance_summary()
returns jsonb language sql stable security definer set search_path = '' as $$
  with bounds as (
    select private.manila_date(now()) as today,
      date_trunc('week',now() at time zone 'Asia/Manila')::date as monday
  ), daily as (
    select distinct check_in_date as day from public.check_in_logs
    where member_id=(select auth.uid())
  ), ranked as (
    select day, row_number() over(order by day desc)::integer as ordinal
    from daily,bounds where day<=today
  ), streak_base as (
    select case when exists (select 1 from daily where day=today) then today else today-1 end as anchor
    from bounds
  )
  select jsonb_build_object(
    'total_visits',(select count(*) from public.check_in_logs where member_id=(select auth.uid())),
    'streak',(select count(*) from ranked,streak_base where day=anchor-(ordinal-1)),
    'week_days',(select coalesce(jsonb_agg(day order by day),'[]'::jsonb) from daily,bounds where day>=monday and day<monday+7)
  );
$$;
revoke execute on function public.my_attendance_summary() from public,anon,service_role;
grant execute on function public.my_attendance_summary() to authenticated;
