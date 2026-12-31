import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const { SUPABASE_TEST_URL: url, SUPABASE_TEST_PUBLIC_KEY: key, SUPABASE_TEST_SERVICE_KEY: serviceKey } = process.env;
assert(url && key && serviceKey, 'Set SUPABASE_TEST_URL, SUPABASE_TEST_PUBLIC_KEY and SUPABASE_TEST_SERVICE_KEY.');
assert(process.env.SUPABASE_TEST_DISPOSABLE === 'yes', 'Use an authorized disposable Supabase project and set SUPABASE_TEST_DISPOSABLE=yes.');

function client(apiKey) {
  return createClient(url, apiKey, { auth: { autoRefreshToken: false, persistSession: false } });
}

async function data(result, label) {
  const response = await result;
  assert(!response.error, `${label}: ${response.error?.message}`);
  return response.data;
}

async function denied(result, label) {
  const response = await result;
  assert.equal(response.error?.code, '42501', label);
}

const service = client(serviceKey);
const guest = client(key);
const tag = randomUUID();
const password = randomUUID();
const roles = ['customer', 'member', 'coach', 'staff', 'admin'];
const users = new Map();
const fixtures = [];
let failure;

async function insert(table, values) {
  const row = await data(service.from(table).insert(values).select('id').single(), `Seed ${table}`);
  fixtures.push({ table, id: row.id });
  return row.id;
}

try {
  for (const role of roles) {
    const email = `homies-${role}-${tag}@example.com`;
    const { user } = await data(service.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { full_name: `Test ${role}`, role: 'admin' },
    }), `Create ${role} fixture`);
    users.set(role, user.id);
    const profile = await data(service.from('users').select().eq('id', user.id).single(), 'Read new customer');
    assert.equal(profile.full_name, `Test ${role}`);
    const roleTable = { member: 'members', staff: 'gym_staff', admin: 'admins' }[role];
    if (roleTable) await data(service.from(roleTable).insert({ user_id: user.id }), `Set fixture role ${role}`);
  }

  const memberId = users.get('member');
  const plan = await insert('membership_plans', { code: tag, name: 'Synthetic plan', duration_days: 1, price: 1 });
  const trainer = await insert('coaches', { slug: tag, full_name: 'Synthetic trainer', specialty: 'Testing', user_id: users.get('coach') });
  await insert('memberships', { member_id: memberId, plan_id: plan, end_date: '2099-01-01' });
  await insert('check_in_logs', { member_id: memberId });
  await insert('trainer_bookings', {
    trainer_id: trainer, member_id: memberId, booking_date: '2099-01-01', start_time: '10:00', end_time: '11:00',
  });
  await insert('inventory_items', { name: 'Synthetic SKU', category: 'merch', sku: tag, stock_qty: 1, unit_cost: 1, selling_price: 2 });
  await insert('finance_transactions', { description: tag, type: 'inflow', category: 'merch_sale', amount: 2 });

  assert.equal((await data(guest.from('coaches').select('id, slug, full_name').eq('slug', tag), 'Guest trainer catalog')).length, 1);
  assert.equal((await data(guest.from('membership_plans').select('id').eq('code', tag), 'Guest plan catalog')).length, 1);
  for (const table of ['users', 'members', 'admins', 'gym_staff', 'memberships', 'check_in_logs', 'trainer_bookings', 'inventory_items', 'finance_transactions']) {
    await denied(guest.from(table).select('*').limit(1), `Guest cannot read ${table}`);
  }

  for (const role of roles) {
    const authenticated = client(key);
    const id = users.get(role);
    const operator = role === 'staff' || role === 'admin';
    await data(authenticated.auth.signInWithPassword({ email: `homies-${role}-${tag}@example.com`, password }), `Sign in as ${role}`);
    const own = await data(authenticated.rpc('get_my_gym_account').single(), `${role} resolves own account`);
    assert.equal(own.id, id);
    assert.equal(own.role, role);
    const other = await data(authenticated.from('users').select('id')
      .eq('id', users.get(role === 'member' ? 'coach' : 'member')), 'Read another account');
    assert.equal(other.length, role === 'admin' ? 1 : 0);
    for (const entry of fixtures.slice(2)) {
      const memberRow = role === 'member' && ['memberships', 'check_in_logs', 'trainer_bookings'].includes(entry.table);
      const staffRow = role === 'staff' && entry.table !== 'finance_transactions';
      const coachRow = role === 'coach' && entry.table === 'trainer_bookings';
      const rows = await data(authenticated.from(entry.table).select('id').eq('id', entry.id), `${role} reads ${entry.table}`);
      assert.equal(rows.length, role === 'admin' || staffRow || coachRow || memberRow ? 1 : 0, `${role} reading ${entry.table}`);
    }
    await denied(authenticated.from('admins').insert({ user_id: id }), `${role} cannot assign admin privileges`);
    await denied(authenticated.from('members').insert({ user_id: id }), `${role} cannot create an official membership`);
    await denied(authenticated.from('coaches').update({ user_id: id }).eq('id', trainer), `${role} cannot claim coach identity`);
    if (!operator) {
      await data(authenticated.auth.updateUser({ data: { role: 'admin' } }), 'Update editable user metadata');
      const account = await data(authenticated.rpc('get_my_gym_account').single(), 'Check trusted account role');
      assert.equal(account.role, role);
      const rows = await data(authenticated.from('finance_transactions').select('id').eq('id', fixtures.at(-1).id), 'Metadata does not grant finance read');
      assert.equal(rows.length, 0);
    }
  }
} catch (error) {
  failure = error;
} finally {
  const cleanupErrors = [];
  for (const { table, id } of fixtures.reverse()) {
    try {
      await data(service.from(table).delete().eq('id', id), `Clean up fixture in ${table}`);
    } catch (error) {
      cleanupErrors.push(error);
    }
  }
  if (users.has('member')) {
    try {
      await data(service.from('members').delete().eq('user_id', users.get('member')), 'Clean up official member fixture');
    } catch (error) {
      cleanupErrors.push(error);
    }
  }
  for (const id of users.values()) {
    try {
      await data(service.auth.admin.deleteUser(id), 'Clean up synthetic account');
    } catch (error) {
      cleanupErrors.push(error);
    }
  }
  if (cleanupErrors.length) throw new AggregateError(failure ? [failure, ...cleanupErrors] : cleanupErrors);
}
if (failure) throw failure;
console.log('Supabase permission checks passed for guest, customer, member, coach, staff, and admin.');
