create or replace function private.provision_gym_owner()
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  owner_id uuid;
begin
  select u.id into owner_id
  from auth.users u
  where lower(u.email) = 'homiesfitness37@gmail.com'
    and u.email_confirmed_at is not null
    and exists (
      select 1 from auth.identities i
      where i.user_id = u.id
        and i.provider = 'google'
        and lower(i.identity_data ->> 'email') = 'homiesfitness37@gmail.com'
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
