alter table public.profiles rename to users;
alter table public.trainers rename to coaches;
alter table public.coaches rename column profile_id to user_id;

create table public.admins (
  user_id uuid primary key references public.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

create table public.gym_staff (
  user_id uuid primary key references public.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);

create table public.members (
  user_id uuid primary key references public.users(id),
  registered_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.gym_staff enable row level security;
alter table public.members enable row level security;
revoke all on public.admins, public.gym_staff, public.members from public, anon, authenticated;
grant select, insert, update, delete on public.admins, public.gym_staff, public.members to service_role;

create function private.is_gym_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function private.is_gym_admin() from public, anon, service_role;
grant execute on function private.is_gym_admin() to authenticated;

create or replace function private.is_gym_operator()
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_gym_admin()
    or exists (select 1 from public.gym_staff where user_id = (select auth.uid()));
$$;

drop policy read_finance on public.finance_transactions;
create policy read_finance on public.finance_transactions for select to authenticated
  using ((select private.is_gym_admin()));

drop policy read_profiles on public.users;
create policy read_users on public.users for select to authenticated
  using (id = (select auth.uid()) or (select private.is_gym_admin()));

grant select on public.members to authenticated;
create policy read_members on public.members for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_gym_admin()));

create function private.current_coach_id()
returns uuid language sql stable security definer set search_path = '' as $$
  select id from public.coaches where user_id = (select auth.uid());
$$;

revoke execute on function private.current_coach_id() from public, anon, service_role;
grant execute on function private.current_coach_id() to authenticated;

drop policy read_bookings on public.trainer_bookings;
create policy read_bookings on public.trainer_bookings for select to authenticated
  using (
    member_id = (select auth.uid())
    or (select private.is_gym_operator())
    or trainer_id = (select private.current_coach_id())
  );

-- Role information comes from dedicated records. Editable Auth metadata supplies display text only.
create function public.get_my_gym_account()
returns table (id uuid, full_name text, role text)
language sql stable security definer set search_path = '' as $$
  select u.id, u.full_name,
    case
      when private.is_gym_admin() then 'admin'
      when private.current_coach_id() is not null then 'coach'
      when private.is_gym_operator() then 'staff'
      when exists (select 1 from public.members m where m.user_id = u.id) then 'member'
      else 'customer'
    end
  from public.users u
  where u.id = (select auth.uid());
$$;

revoke execute on function public.get_my_gym_account() from public, anon, service_role;
grant execute on function public.get_my_gym_account() to authenticated;

create or replace function private.sync_auth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users (id, email, full_name)
  values (new.id, new.email, coalesce(
    nullif(left(btrim(new.raw_user_meta_data ->> 'full_name'), 120), ''),
    nullif(left(btrim(new.raw_user_meta_data ->> 'name'), 120), ''),
    'Gym customer'
  ))
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger preserve_qr_token on public.users;
drop function private.reject_qr_token_change();
alter table public.users drop column qr_code_token, drop column role;

-- Adopt a verified Google account as the owner through an explicit database operation.
create function private.provision_gym_owner()
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid;
begin
  select u.id into owner_id
  from auth.users u
  where lower(u.email) = 'homiesgitness37@gmail.com'
    and u.email_confirmed_at is not null
    and exists (
      select 1 from auth.identities i
      where i.user_id = u.id
        and i.provider = 'google'
        and lower(i.identity_data ->> 'email') = 'homiesgitness37@gmail.com'
        and i.identity_data ->> 'email_verified' = 'true'
    );

  if owner_id is null then
    raise exception 'The verified owner Google account must sign in before provisioning';
  end if;

  insert into public.admins (user_id) values (owner_id) on conflict do nothing;
  return owner_id;
end;
$$;

revoke execute on function private.provision_gym_owner() from public, anon, authenticated, service_role;
