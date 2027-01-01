import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const { SUPABASE_TEST_URL: url, SUPABASE_TEST_PUBLIC_KEY: key, SUPABASE_TEST_SERVICE_KEY: secret } = process.env;
assert(url && key && secret && process.env.SUPABASE_TEST_DISPOSABLE === 'yes', 'Use an authorized disposable Supabase project.');
const client = (apiKey) => createClient(url, apiKey, { auth: { autoRefreshToken: false, persistSession: false } });
const service = client(secret);
const tag = randomUUID();
const password = randomUUID();
const users = [];
const requests = [];
let annualPlan;
let coachId;
const trainingRequests = [];
let failure;

async function data(result, name) {
  const response = await result;
  assert(!response.error, `${name}: ${response.error?.message}`);
  return response.data;
}

async function actor(name) {
  const email = `homies-pass-${name}-${tag}@example.com`;
  const { user } = await data(service.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: { full_name: `Synthetic ${name}` },
  }), 'create synthetic user');
  users.push(user.id);
  const app = client(key);
  await data(app.auth.signInWithPassword({ email, password }), 'sign in as synthetic user');
  return { id: user.id, email, app };
}

async function request(actor, plan) {
  const id = randomUUID();
  requests.push(id);
  await data(actor.app.rpc('request_gym_pass', { p_request_id: id, p_plan_id: plan }), 'request pass');
  return id;
}

try {
  const visitor = await actor('visitor');
  const member = await actor('member');
  const operator = await actor('owner');
  const monthlyCustomer = await actor('monthly-customer');
  const coach = await actor('coach');
  await data(service.from('admins').insert({ user_id: operator.id }), 'assign synthetic admin');
  const catalog = await data(service.from('membership_plans').select('id, code').in('code', ['daily-regular', 'monthly-regular']), 'read seeded plans');
  const daily = catalog.find(({ code }) => code === 'daily-regular').id;
  const monthly = catalog.find(({ code }) => code === 'monthly-regular').id;
  annualPlan = (await data(service.from('membership_plans').insert({
    code: tag, name: 'Synthetic annual plan', kind: 'annual', duration_days: 365, price: 1000,
  }).select('id').single(), 'seed annual test plan')).id;

  const eligible = await data(monthlyCustomer.app.rpc('available_gym_plans'), 'load plans without annual membership');
  assert(eligible.some(({ id }) => id === monthly));
  const nonMemberMonthly = await request(monthlyCustomer, monthly);
  const dailyRequest = await request(visitor, daily);
  const unauthorized = await visitor.app.rpc('approve_gym_pass', { p_request_id: dailyRequest });
  assert.equal(unauthorized.error?.code, '42501');
  const approve = (id) => data(operator.app.rpc('approve_gym_pass', { p_request_id: id }), 'approve cash payment');
  await approve(nonMemberMonthly);
  const monthlyAccount = await data(monthlyCustomer.app.rpc('get_my_gym_account').single(), 'read monthly customer role');
  assert.equal(monthlyAccount.role, 'customer');
  const monthlyAccess = await data(monthlyCustomer.app.rpc('get_my_gym_pass'), 'read monthly access without annual membership');
  assert(monthlyAccess.gym_access_until);
  assert.equal(monthlyAccess.annual_membership_until, null);
  assert.match(monthlyAccess.qr_token, /^[\da-f-]{36}$/);
  const approvals = await Promise.all([approve(dailyRequest), approve(dailyRequest)]);
  assert.equal(approvals[0].id, approvals[1].id);
  const today = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Manila' }).format(new Date());
  const tomorrow = new Date(Date.parse(today + 'T00:00:00Z') + 86_400_000).toISOString().slice(0, 10);
  assert.equal(approvals[0].start_date, today);
  assert.equal(approvals[0].end_date, tomorrow);
  const dailyPass = await data(visitor.app.rpc('get_my_gym_pass'), 'read daily access');
  assert.match(dailyPass.qr_token, /^[\da-f-]{36}$/);
  assert.equal(dailyPass.gym_access_until, tomorrow);
  const denied = await visitor.app.rpc('scan_gym_visit', { p_token: dailyPass.qr_token, p_checkout: false });
  assert.equal(denied.error?.code, '42501');
  const results = await Promise.all(Array.from({ length: 2 }, () =>
    data(operator.app.rpc('scan_gym_visit', { p_token: dailyPass.qr_token, p_checkout: false }), 'concurrent QR presentation')));
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Manila', hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
  assert.deepEqual(new Set(results.map(({ status }) => status)),
    new Set([hour >= 6 && hour < 22 ? 'checked_in' : 'no_access', 'invalid_qr']));
  if (hour >= 6 && hour < 22) {
    const fresh = await data(visitor.app.rpc('get_my_gym_pass'), 'issue checkout QR');
    assert.equal((await data(operator.app.rpc('scan_gym_visit', { p_token: fresh.qr_token, p_checkout: true }), 'checkout')).status, 'checked_out');
  }

  const annualTerm = await approve(await request(member, annualPlan));
  assert.equal((await data(member.app.rpc('get_my_gym_account').single(), 'read member role')).role, 'member');
  const annualOnly = await data(member.app.rpc('get_my_gym_pass'), 'read annual registration');
  assert(annualOnly.annual_membership_until);
  assert.equal(annualOnly.gym_access_until, null);
  assert.match(annualOnly.qr_token, /^[\da-f-]{36}$/);

  const term = await approve(await request(member, monthly));
  const renewal = await request(member, monthly);
  const renewed = await Promise.all([approve(renewal), approve(renewal)]);
  assert.equal(renewed[0].id, renewed[1].id);
  assert.equal(renewed[0].start_date, term.end_date);
  assert.equal(renewed[0].renewal_day, term.renewal_day);
  assert.equal(renewed[0].starts_at, term.expires_at);
  assert.equal((await data(operator.app.rpc('scan_gym_visit', { p_token: randomUUID(), p_checkout: false }), 'scan invalid QR')).status, 'invalid_qr');

  const reminderDate = new Date(Date.parse(today + 'T00:00:00Z') + 3 * 86_400_000).toISOString().slice(0, 10);
  await data(service.from('memberships').update({ end_date: reminderDate, expires_at: reminderDate + 'T15:00:00+08:00' }).eq('id', annualTerm.id), 'move synthetic expiry three days out');
  const due = await data(service.rpc('queue_expiry_reminders'), 'find revised reminders');
  const reminders = await Promise.all(due.map(({ reminder_id }) =>
    data(service.rpc('get_expiry_reminder', { p_reminder_id: reminder_id }).maybeSingle(), 'revalidate reminder')));
  const notice = reminders.find((item) => item?.recipient === member.email);
  assert.equal(notice?.days_before, 3);
  await data(service.rpc('mark_expiry_reminder_sent', { p_reminder_id: notice.reminder_id }), 'simulate provider acceptance');
  const replay = await data(service.rpc('queue_expiry_reminders'), 'check sent reminder deduplication');
  assert(!replay.some((item) => item.reminder_id === notice.reminder_id));

  coachId = (await data(service.from('coaches').insert({
    user_id: coach.id, slug: tag, full_name: 'Synthetic coach', specialty: 'Testing',
  }).select('id').single(), 'seed a coach with a verified fixture account')).id;
  const trainingDay = new Date(Date.parse(tomorrow + 'T00:00:00Z') + 86_400_000).toISOString().slice(0,10);
  const time = (hour) => `${trainingDay}T${String(hour).padStart(2,'0')}:00:00+08:00`;
  const newTraining = (who, id, packageName, starts) => who.app.rpc('request_coaching', {
    p_request_id: id,p_coach: coachId,p_package: packageName,p_starts: starts,
  });
  const firstId = randomUUID();
  const competingId = randomUUID();
  trainingRequests.push(firstId,competingId);
  const concurrent = await Promise.all([
    newTraining(visitor,firstId,'single',[time(8)]),
    newTraining(member,competingId,'single',[time(8)]),
  ]);
  assert.equal(concurrent.filter((result) => !result.error).length,1,'only one customer can hold a fixed slot');
  assert.equal(concurrent.filter((result) => result.error?.code === 'P0001').length,1);
  const held = concurrent.find((result) => !result.error).data;
  assert.equal(Date.parse(held.hold_until)-Date.parse(held.created_at),3_600_000);
  const pendingMail = await data(service.rpc('pending_coach_request_notifications'), 'queue new coach email');
  assert(pendingMail.some(({ request_id }) => request_id === held.id));
  await data(service.rpc('mark_coach_request_notification_sent',{ p_request_id: held.id }), 'simulate coach email confirmation');
  const beforeCoach = await operator.app.rpc('approve_coaching_payment',{ p_request_id: held.id });
  assert.equal(beforeCoach.error?.code,'P0001');
  const wrongCoach = await visitor.app.rpc('respond_to_coaching',{ p_request_id: held.id,p_accept: true });
  assert.equal(wrongCoach.error?.code,'42501');
  await data(coach.app.rpc('respond_to_coaching',{ p_request_id: held.id,p_accept: true }), 'coach accepts held session');
  const trained = await Promise.all([0,1].map(() => data(operator.app.rpc('approve_coaching_payment',{ p_request_id: held.id }), 'record training payment')));
  assert.equal(trained[0].approved_at,trained[1].approved_at);
  const trainingLedger = await data(service.from('finance_transactions').select('id').eq('reference_id',held.id), 'verify single training payment entry');
  assert.equal(trainingLedger.length,1);

  const dates = Array.from({ length: 12 }, (_,i) =>
    new Date(Date.parse(trainingDay+'T00:00:00Z') + (i+1)*86_400_000).toISOString().slice(0,10)+'T10:00:00+08:00');
  const promoId = randomUUID();
  trainingRequests.push(promoId);
  await data(newTraining(member,promoId,'promo12',dates), 'member books 12 live sessions');
  const noOverlap = await member.app.rpc('available_coach_slots',{ p_coach: coachId,p_day: dates[0].slice(0,10) });
  assert(!noOverlap.error && !noOverlap.data.some(({ starts_at }) => Date.parse(starts_at) === Date.parse(dates[0])));
  await data(coach.app.rpc('respond_to_coaching',{ p_request_id: promoId,p_accept: false }), 'coach rejects whole package');
  const reopened = await data(member.app.rpc('available_coach_slots',{ p_coach: coachId,p_day: dates[0].slice(0,10) }), 'reopen rejected slots');
  assert(reopened.some(({ starts_at }) => Date.parse(starts_at) === Date.parse(dates[0])));

  const expiredId = randomUUID();
  trainingRequests.push(expiredId);
  await data(newTraining(visitor,expiredId,'single',[dates[0]]), 'reserve test slot for expiry');
  await data(service.from('training_requests').update({ hold_until: new Date(Date.now()-5_000).toISOString() }).eq('id', expiredId), 'simulate expired hold');
  const lateCoach = await coach.app.rpc('respond_to_coaching',{ p_request_id: expiredId,p_accept: true });
  assert.equal(lateCoach.error?.code,'P0001');
  const replacementId = randomUUID();
  trainingRequests.push(replacementId);
  await data(newTraining(member,replacementId,'single',[dates[0]]), 'reuse slot immediately after hold expiry');

  for (const id of requests) {
    const ledger = await data(service.from('finance_transactions').select('id').eq('reference_id', id), 'check finance idempotency');
    assert.equal(ledger.length, 1);
  }
} catch (error) {
  failure = error;
} finally {
  const cleanup = [];
  async function remove(query) {
    const { error } = await query;
    if (error) cleanup.push(error.message);
  }
  if (trainingRequests.length) {
    await remove(service.from('finance_transactions').delete().in('reference_id', trainingRequests));
    await remove(service.from('training_requests').delete().in('id', trainingRequests));
  }
  if (coachId) await remove(service.from('coaches').delete().eq('id',coachId));
  if (requests.length) {
    await remove(service.from('finance_transactions').delete().in('reference_id', requests));
    await remove(service.from('memberships').delete().in('pass_request_id', requests));
    await remove(service.from('pass_requests').delete().in('id', requests));
  }
  if (users.length) {
    await remove(service.from('check_in_logs').delete().in('member_id', users));
    await remove(service.from('members').delete().in('user_id', users));
  }
  if (annualPlan) await remove(service.from('membership_plans').delete().eq('id', annualPlan));
  for (const id of users) await remove(service.auth.admin.deleteUser(id));
  if (cleanup.length) throw new AggregateError(failure ? [failure, ...cleanup] : cleanup, 'Synthetic fixture cleanup failed');
}
if (failure) throw failure;
console.log('Staging passed monthly eligibility, pass and QR checks, concurrent training holds, two-stage approval, expiry, and ledger replay.');
