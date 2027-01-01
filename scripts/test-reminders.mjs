import assert from 'node:assert/strict';

Object.assign(process.env, {
  SUPABASE_URL: 'https://homies-reminder-fixture.example.test',
  SUPABASE_SERVICE_KEY: 'synthetic-fixture',
  RESEND_API_KEY: 'synthetic-fixture',
  HOMIES_REMINDER_FROM: 'Gym Test <gym@example.test>',
  HOMIES_APP_URL: 'https://homies-gym.example.test',
});
const messages = [];
const acknowledged = [];
const fixtures = {
  three: { reminder_id: 'three', recipient: 'fixture-3@example.test', expires_at: '2027-02-28T07:00:00Z', pass_name: 'Monthly Pass', days_before: 3 },
  one: { reminder_id: 'one', recipient: 'fixture-1@example.test', expires_at: '2027-02-28T07:00:00Z', pass_name: 'Annual Club', days_before: 1 },
};
let providerRejects = true;

globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname === 'api.resend.com') {
    const body = JSON.parse(init.body);
    const key = new Headers(init.headers).get('Idempotency-Key');
    messages.push({ key, ...body });
    const failOnce = body.to[0] === fixtures.one.recipient && providerRejects;
    if (failOnce) providerRejects = false;
    return Response.json({}, { status: failOnce ? 503 : 200 });
  }
  assert.equal(url.hostname, 'homies-reminder-fixture.example.test');
  const body = JSON.parse(init.body);
  switch (url.pathname.split('/').at(-1)) {
    case 'queue_expiry_reminders':
      return Response.json(['three', 'one', 'superseded'].filter((id) => !acknowledged.includes(id)).map((id) => ({ reminder_id: id })));
    case 'get_expiry_reminder':
      return Response.json(fixtures[body.p_reminder_id] ? [fixtures[body.p_reminder_id]] : []);
    case 'mark_expiry_reminder_sent':
      acknowledged.push(body.p_reminder_id);
      return Response.json(null);
    case 'pending_coach_request_notifications':
      return Response.json([]);
    default:
      throw new Error('Unexpected reminder request');
  }
};

await import('./send-expiry-reminders.mjs?first-run');
assert.deepEqual(acknowledged, ['three']);
assert.equal(process.exitCode, 1);
process.exitCode = 0;
await import('./send-expiry-reminders.mjs?retry');
assert.deepEqual(acknowledged, ['three', 'one']);
assert.equal(messages.length, 3);
assert.match(messages[0].subject, /3 days/);
assert.match(messages[1].subject, /1 day$/);
assert.equal(messages[1].key, messages[2].key);
assert(messages.every((item) => item.text.includes('https://homies-gym.example.test/book') && item.text.includes('Manila time')));
console.log('Synthetic expiry messages, superseded reminder suppression, provider failure, and retry passed.');
