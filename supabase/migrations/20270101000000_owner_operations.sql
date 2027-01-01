-- Preserve existing role associations while restricting operations to the owner.
create or replace function private.is_gym_operator()
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_gym_admin();
$$;

create or replace function public.get_my_gym_account()
returns table (id uuid, full_name text, role text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.full_name,
    case
      when private.is_gym_admin() then 'admin'
      when private.current_coach_id() is not null then 'coach'
      when exists (select 1 from public.members m where m.user_id = u.id) then 'member'
      else 'customer'
    end
  from public.users u
  where u.id = (select auth.uid());
$$;

create table private.operation_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  occurred_at timestamptz not null default clock_timestamp(),
  action text not null,
  record_id uuid not null,
  result text not null
);
