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
  const historicalUser = randomUUID();
  for (const file of (await readdir(migrations)).filter((name) => name.endsWith('.sql')).sort()) {
    await db.exec(await readFile(new URL(file, migrations), 'utf8'));
    if (file === '20261231005000_live_training_requests.sql') {
      await db.query("insert into auth.users values ($1,'legacy@example.test',now(),'{}'::jsonb)", [historicalUser]);
      await db.query("insert into public.check_in_logs(member_id,check_in_date) values ($1,'2026-12-30')", [historicalUser]);
    }
  }
  await db.exec(await readFile(new URL('../supabase/seed.sql', import.meta.url), 'utf8'));
  const legacy = await db.query('delete from public.check_in_logs where member_id=$1 returning access_type,checked_out_at', [historicalUser]);
  assert.deepEqual(legacy.rows, [{ access_type: null, checked_out_at: null }]);
  await db.query('delete from auth.users where id=$1', [historicalUser]);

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
  assert.equal(await count('membership_plans'), 6);
  for (const table of operational) await assert.rejects(db.query(`select id from public.${table}`), { code: '42501' });
  await assert.rejects(db.query('select * from public.get_my_gym_account()'), { code: '42501' });
  await assert.rejects(db.query('select user_id from public.coaches'), { code: '42501' });

  await db.exec('reset role; set role authenticated');
  const expectedCounts = {
    customer: [1, 0, 0, 0, 0, 0],
    member: [1, 1, 1, 2, 0, 0],
    coach: [1, 0, 0, 1, 0, 0],
    staff: [1, 0, 0, 0, 0, 0],
    admin: [5, 1, 1, 2, 1, 1],
  };
  for (const [role, id] of Object.entries(ids)) {
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
    const { rows } = await db.query('select * from public.get_my_gym_account()');
    assert.deepEqual(rows, [{ id, full_name: role, role: role === 'staff' ? 'customer' : role }]);
    assert.deepEqual(await Promise.all(operational.map(count)), expectedCounts[role], role);
    for (const table of ['admins', 'gym_staff', 'members']) {
      await assert.rejects(db.query(`insert into public.${table} values ($1)`, [id]), { code: '42501' });
    }
    await assert.rejects(db.query('update public.coaches set user_id = $1 where user_id is null', [id]), { code: '42501' });
    await assert.rejects(db.query('select private.provision_gym_owner()'), { code: '42501' });
  }
  const as = async (role) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)", [ids[role]]);
  };
  const rows = async (sql, args = []) => (await db.query(sql, args)).rows;
  const sku = randomUUID();
  const movement = randomUUID();
  const machine = randomUUID();
  const expense = randomUUID();
  const pass = randomUUID();
  const expired = randomUUID();

  await as('customer');
  const [{ id: monthly }] = await rows("select id from public.available_gym_plans() where code='monthly-regular'");
  await db.query('select public.request_gym_pass($1,$2)', [pass, monthly]);
  await db.query('select public.request_gym_pass($1,$2)', [expired, monthly]);
  await assert.rejects(db.query('select public.approve_gym_pass($1)', [pass]), { code: '42501' });
  await db.exec('reset role');
  await db.query("update public.pass_requests set created_at=now()-interval '1 hour' where id=$1", [expired]);

  await as('admin');
  await assert.rejects(db.query('select public.approve_gym_pass($1)', [expired]), /closed/);
  const [approved] = await rows('select * from public.approve_gym_pass($1)', [pass]);
  assert.equal((await rows('select * from public.approve_gym_pass($1)', [pass]))[0].id, approved.id);
  assert.equal((await rows('select count(*)::int n from public.finance_transactions where reference_id=$1', [pass]))[0].n, 1);
  assert(approved.starts_at instanceof Date && approved.expires_at > approved.starts_at);

  await db.query("select public.save_inventory_product($1,'revised-sku','Test whey','supplement',250,0)", [sku]);
  await db.query("select public.record_inventory_movement($1,$2,'restock',1)", [randomUUID(), sku]);
  await db.query("select public.record_inventory_movement($1,$2,'sale',1,250)", [movement, sku]);
  await db.query("select public.record_inventory_movement($1,$2,'sale',1,250)", [movement, sku]);
  await assert.rejects(db.query("select public.record_inventory_movement($1,$2,'sale',1,250)", [randomUUID(), sku]), /Insufficient stock/);
  assert.equal((await rows('select stock_qty from public.inventory_items where id=$1', [sku]))[0].stock_qty, 0);
  assert.equal((await rows('select count(*)::int n from public.finance_transactions where reference_id=$1', [movement]))[0].n, 1);

  await db.query("select public.save_equipment($1,'Test rack','Strength','Inspect bearings')", [machine]);
  assert.equal((await rows('select count(*)::int n from public.finance_transactions where reference_id=$1', [machine]))[0].n, 0);
  await db.query("select public.record_gym_expense($1,'maintenance','Replace bearings',50,$2)", [expense, machine]);
  await db.query("select public.record_gym_expense($1,'maintenance','Replace bearings',50,$2)", [expense, machine]);
  const [{ report }] = await rows("select public.owner_cash_report((now() at time zone 'Asia/Manila')::date,'day') report");
  assert.equal(report.inflow - report.outflow, report.balance);
  assert.equal(report.entries.filter((entry) => entry.id === expense).length, 1);
  await as('member');
  assert.equal((await rows('select id from public.equipment_items where id=$1', [machine])).length, 1);
  await assert.rejects(db.query("select public.owner_cash_report(current_date,'day')"), { code: '42501' });
  await assert.rejects(db.query("select public.record_inventory_movement($1,$2,'restock',1)", [randomUUID(),sku]), { code: '42501' });
  await as('admin');
  await db.query("select public.save_equipment($1,'Test rack','Strength',null)", [machine]);
  await as('member');
  assert.equal((await rows('select id from public.equipment_items where id=$1', [machine])).length, 0);

  await db.exec('reset role');
  const [{ id: coach }] = await rows("select id from public.coaches where slug='marcus-reyes'");
  const [{ id: otherCoach }] = await rows("select id from public.coaches where slug='diego-navarro'");
  const [{ day: scheduleDay }] = await rows("select (private.manila_date(now())+2)::text as day");
  const firstSlot = `${scheduleDay}T08:00:00+08:00`;
  const laterSlot = `${scheduleDay}T10:00:00+08:00`;
  await as('customer');
  assert.equal((await rows('select starts_at from public.available_coach_slots($1,$2)', [coach,scheduleDay])).length, 8);
  await assert.rejects(db.query("select public.request_coaching($1,$2,'promo12',$3::timestamptz[])", [
    randomUUID(),coach,Array.from({length:11},(_,i)=>`${scheduleDay}T${String(6+i).padStart(2,'0')}:00:00+08:00`),
  ]), /every session/);
  const firstRequest = randomUUID();
  await db.query("select public.request_coaching($1,$2,'single',$3::timestamptz[])", [firstRequest,coach,[firstSlot]]);
  await assert.rejects(db.query("select public.request_coaching($1,$2,'single',$3::timestamptz[])", [randomUUID(),otherCoach,[firstSlot]]), /overlaps/);
  await db.query("select public.request_coaching($1,$2,'single',$3::timestamptz[])", [randomUUID(),coach,[laterSlot]]);
  await as('coach');
  await assert.rejects(db.query('select public.set_coach_day_available($1,false)', [scheduleDay]), /reservation or active hold/);
  const nextDay = new Date(Date.parse(scheduleDay) + 86400000).toISOString().slice(0,10);
  await db.query('select public.set_coach_day_available($1,false)', [nextDay]);
  const [blocked] = await rows('select open_slots from public.coach_open_days($1,$2) where day=$2', [coach,nextDay]);
  assert.equal(Number(blocked.open_slots),0);
  await db.query('select public.set_coach_day_available($1,true)', [nextDay]);
  assert.equal((await rows('select starts_at from public.available_coach_slots($1,$2)', [coach,nextDay])).length, 8);
  await db.exec('reset role');
  const training = randomUUID();
  const booking = randomUUID();
  await db.query(`insert into public.training_requests
    (id,user_id,coach_id,package,price,created_at,hold_until,coach_accepted_at,approved_at,approved_by)
    values ($1,$2,$3,'single',300,now(),now()+interval '1 hour',now(),now(),$4)`, [training,ids.staff,coach,ids.admin]);
  await db.query(`insert into public.trainer_bookings
    (id,trainer_id,member_id,booking_date,start_time,end_time,status,training_request_id)
    values ($1,$2,$3,'2026-12-29','08:00','10:00','confirmed',$4)`, [booking,coach,ids.staff,training]);
  const [entry] = await rows(`select private.visit_access($1,'2026-12-29 07:44+08') as early,
    private.visit_access($1,'2026-12-29 07:45+08') as permitted,
    private.visit_access($1,'2026-12-29 10:00+08') as ended`, [ids.staff]);
  assert.deepEqual(entry, { early: null, permitted: 'pt', ended: null });
  await as('coach');
  await db.query('select public.record_coaching_attendance($1,false)', [booking]);
  await db.query('select public.record_coaching_attendance($1,false)', [booking]);
  await assert.rejects(db.query('select public.record_coaching_attendance($1,true)', [booking]), /confirmed session/);

  await as('staff');
  const [{ pass: issued }] = await rows('select public.get_my_gym_pass() pass');
  await assert.rejects(db.query('select public.scan_gym_visit($1,true)', [issued.qr_token]), { code: '42501' });
  await db.exec('reset role');
  await db.query(`insert into public.check_in_logs(member_id,scanned_by,access_type) values ($1,$2,'pt')`, [ids.staff,ids.admin]);
  await as('admin');
  assert.equal((await rows('select public.scan_gym_visit($1,true) result', [issued.qr_token]))[0].result.status, 'checked_out');
  assert.equal((await rows('select public.scan_gym_visit($1,true) result', [issued.qr_token]))[0].result.status, 'invalid_qr');

  await db.exec('reset role');
  const fixtureTerms = [];
  for (const days of [1,3]) {
    const term = randomUUID();
    fixtureTerms.push(term);
    await db.query(`insert into public.memberships(id,member_id,plan_id,status,start_date,end_date)
      values ($1,$2,$3,'active',private.manila_date(now())-30,private.manila_date(now())+$4::int)`,
      [term,ids.member,monthly,days]);
  }
  await db.exec('set role service_role');
  const due = await rows('select * from public.queue_expiry_reminders()');
  assert.equal(due.length, 2);
  const reminders = await Promise.all(due.map(({ reminder_id }) =>
    rows('select * from public.get_expiry_reminder($1)', [reminder_id])));
  assert.deepEqual(reminders.map(([reminder]) => reminder.days_before).sort(), [1,3]);
  await db.query('select public.mark_expiry_reminder_sent($1)', [due[0].reminder_id]);
  assert.equal((await rows('select * from public.queue_expiry_reminders()')).length, 1);
  await db.exec('reset role');
  await db.query(`insert into public.memberships(member_id,plan_id,status,start_date,end_date)
    select member_id,plan_id,'active',end_date,end_date+30 from public.memberships where id=any($1::uuid[])`, [fixtureTerms]);
  await db.exec('set role service_role');
  assert.equal((await rows('select * from public.queue_expiry_reminders()')).length, 0);
  console.log('Migrations, six account boundaries, cash deadlines, stock replay, report reconciliation, equipment, PT entry boundaries, single-use checkout, and reminder offsets passed.');
} finally {
  await db.close();
}
