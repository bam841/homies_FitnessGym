import { createClient } from '@supabase/supabase-js';

const { SUPABASE_URL, SUPABASE_SERVICE_KEY, RESEND_API_KEY, HOMIES_REMINDER_FROM, HOMIES_APP_URL } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || !RESEND_API_KEY || !HOMIES_REMINDER_FROM || !HOMIES_APP_URL) {
  console.error('The reminder runner requires SUPABASE_URL, SUPABASE_SERVICE_KEY, RESEND_API_KEY, HOMIES_REMINDER_FROM, and HOMIES_APP_URL.');
  process.exit(1);
}

const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const renewalLink = new URL('/book', HOMIES_APP_URL).href;
const localTime = new Intl.DateTimeFormat('en-PH', {
  dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Manila',
});
const tasks = [
  {
    read: 'queue_expiry_reminders',
    recheck: 'get_expiry_reminder',
    acknowledge: 'mark_expiry_reminder_sent',
    idField: 'reminder_id',
    arg: 'p_reminder_id',
    subject: (item) => `Your Homies pass expires in ${item.days_before} ${item.days_before === 1 ? 'day' : 'days'}`,
    text: (item) => `${item.pass_name} expires ${localTime.format(new Date(item.expires_at))} (Manila time). Request renewal at ${renewalLink}.`,
  },
  {
    read: 'pending_coach_request_notifications',
    acknowledge: 'mark_coach_request_notification_sent',
    idField: 'request_id',
    arg: 'p_request_id',
    subject: () => 'New Homies Fitness Gym coaching request',
    text: (item) => {
      const due = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' })
        .format(new Date(item.hold_until));
      return `Sign in to Homies Fitness Gym to review your new coaching request before ${due} (Manila time).`;
    },
  },
];

let sent = 0;
let failed = 0;
for (const task of tasks) {
  const { data: notifications, error } = await db.rpc(task.read);
  if (error) {
    failed += 1;
    continue;
  }
  for (const queued of notifications) {
    try {
      let item = queued;
      if (task.recheck) {
        const { data, error: recheckError } = await db.rpc(task.recheck, { [task.arg]: queued[task.idField] }).maybeSingle();
        if (recheckError) throw recheckError;
        if (!data) continue;
        item = data;
      }
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': `homies/${task.read}/${item[task.idField]}`,
        },
        body: JSON.stringify({
          from: HOMIES_REMINDER_FROM,
          to: [item.recipient],
          subject: task.subject(item),
          text: task.text(item),
        }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!response.ok) throw new Error('Email provider rejected the request');
      const { error: markError } = await db.rpc(task.acknowledge, { [task.arg]: item[task.idField] });
      if (markError) throw new Error('Could not record delivery');
      sent += 1;
    } catch {
      failed += 1;
    }
  }
}

console.log(`Notifications sent: ${sent}. Failed: ${failed}.`);
if (failed) process.exitCode = 1;
