import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create table auth.users (
      id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb
    );
    create table auth.identities (
      user_id uuid references auth.users(id), provider text, identity_data jsonb
    );
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
  `);
  const migrations = new URL('../supabase/migrations/', import.meta.url);
  for (const file of (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(file, migrations), 'utf8'));
  }
  await db.exec(await readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8'));

  const dateChecks = await db.query(`
    select private.next_month_expiry('2027-01-31',31)::text as short_february,
      private.next_month_expiry('2028-01-31',31)::text as leap_february,
      private.next_month_expiry('2028-02-29',31)::text as restored_anchor,
      private.manila_date('2027-03-01T15:59:59Z')::text as before_midnight,
      private.manila_date('2027-03-01T16:00:00Z')::text as at_midnight
  `);
  assert.deepEqual(dateChecks.rows[0], {
    short_february: '2027-02-28', leap_february: '2028-02-29', restored_anchor: '2028-03-31',
    before_midnight: '2027-03-01', at_midnight: '2027-03-02',
  });

  const ids = {};
  for (const role of ['customer', 'member', 'coach', 'staff', 'admin']) {
    const id = randomUUID();
    ids[role] = id;
    const email = role === 'admin' ? 'homiesfitness37@gmail.com' : `${role}@example.test`;
    await db.query('insert into auth.users values ($1, $2, now(), $3)', [id, email, { role: 'admin', name: role }]);
    const { rows } = await db.query('select id, full_name from public.users where id = $1', [id]);
    assert.deepEqual(rows, [{ id, full_name: role }]);
  }

  await assert.rejects(db.query('select private.provision_gym_owner()'), /verified owner Google account/);
  await db.query("insert into auth.identities values ($1, 'google', $2)", [
    ids.admin, { email: 'homiesfitness37@gmail.com', email_verified: true },
  ]);
  for (const attempt of [1, 2]) {
    const { rows } = await db.query('select private.provision_gym_owner() as id');
    assert.equal(rows[0].id, ids.admin, `owner provisioning attempt ${attempt}`);
  }

  await db.query('insert into public.members (user_id) values ($1)', [ids.member]);
  await db.query('insert into public.gym_staff (user_id) values ($1)', [ids.staff]);
  await db.query("update public.coaches set user_id = $1 where slug = 'marcus-reyes'", [ids.coach]);
  await db.query("insert into public.memberships (member_id, plan_id, end_date) values ($1, 1, '2099-01-01')", [ids.member]);
  await db.query('insert into public.check_in_logs (member_id) values ($1)', [ids.member]);
  await db.query(`
    insert into public.trainer_bookings (trainer_id, member_id, booking_date, start_time, end_time)
    select id, $1, '2099-01-01', '08:00', '10:00' from public.coaches
    where slug in ('marcus-reyes', 'diego-navarro')
  `, [ids.member]);
  await db.exec(`
    insert into public.inventory_items (name, category, sku, stock_qty, unit_cost, selling_price)
    values ('fixture','merch','fixture',1,1,2);
    insert into public.finance_transactions (type, category, amount, description)
    values ('inflow','merch_sale',2,'fixture');
  `);

  const count = async (table) => (await db.query(`select id from public.${table}`)).rows.length;
  const operational = ['users', 'memberships', 'check_in_logs', 'trainer_bookings', 'inventory_items', 'finance_transactions'];

  await db.exec('set role anon');
  assert.equal(await count('coaches'), 4);
  assert.equal(await count('membership_plans'), 5);
  for (const table of operational) await assert.rejects(db.query(`select id from public.${table}`), { code: '42501' });
  await assert.rejects(db.query('select * from public.get_my_gym_account()'), { code: '42501' });
  await assert.rejects(db.query('select user_id from public.coaches'), { code: '42501' });

  await db.exec('reset role; set role authenticated');
  const expectedCounts = {
    customer: [1, 0, 0, 0, 0, 0],
    member: [1, 1, 1, 2, 0, 0],
    coach: [1, 0, 0, 1, 0, 0],
    staff: [1, 1, 1, 2, 1, 0],
    admin: [5, 1, 1, 2, 1, 1],
  };
  for (const [role, id] of Object.entries(ids)) {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    const { rows } = await db.query('select * from public.get_my_gym_account()');
    assert.deepEqual(rows, [{ id, full_name: role, role }]);
    assert.deepEqual(await Promise.all(operational.map(count)), expectedCounts[role], role);
    for (const table of ['admins', 'gym_staff', 'members']) {
      await assert.rejects(db.query(`insert into public.${table} values ($1)`, [id]), { code: '42501' });
    }
    await assert.rejects(db.query('update public.coaches set user_id = $1 where user_id is null', [id]), { code: '42501' });
    await assert.rejects(db.query('select private.provision_gym_owner()'), { code: '42501' });
  }
  console.log('Migrations, owner provisioning, and the six account permission cases passed in embedded PostgreSQL.');
} finally {
  await db.close();
}
