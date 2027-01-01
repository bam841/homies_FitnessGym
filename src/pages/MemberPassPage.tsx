import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { CoachAvailability } from '../components/CoachAvailability';
import { OwnerMetric } from '../components/OwnerPanel';
import { PortalHeader } from '../components/PortalHeader';
import { MaterialIcon } from '../components/MaterialIcon';
import { StreakMascot } from '../components/StreakMascot';
import { StatusPill } from '../components/StatusPill';
import { manilaDate, manilaDateTime } from '../lib/trainingBooking';
import { SignOutButton } from '../components/SignOutButton';
import { TrainingRequests } from '../components/TrainingRequests';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface Pass {
  gym_access_until: string | null;
  annual_membership_until: string | null;
  access_expires_at?: string | null;
  perks_expire_at?: string | null;
  qr_token: string | null;
  qr_expires_at: string | null;
}

interface Attendance {
  total_visits: number;
  streak: number;
  week_days: string[];
}

interface Notice {
  id: string;
  name: string;
  zone: string;
  notice: string;
}

interface Visit {
  id: number;
  checked_in_at: string;
  checked_out_at?: string | null;
}

interface Request {
  id: string;
  plan_name: string;
  hold_until?: string;
  declined_at?: string | null;
  approved_at: string | null;
}

const weekday = new Intl.DateTimeFormat('en-PH', { weekday: 'short', timeZone: 'UTC' });

function currentWeek() {
  const today = new Date(`${manilaDate.format(new Date())}T00:00:00Z`);
  const monday = today.getUTCDate() - (today.getUTCDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, index) =>
    new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), monday + index)));
}

export function MemberPassPage() {
  const { profile } = useAuth();
  const [pass, setPass] = useState<Pass | null>(null);
  const [visits, setVisits] = useState<Visit[]>();
  const [attendance, setAttendance] = useState<Attendance>();
  const [notices, setNotices] = useState<Notice[]>();
  const [noticesFailed, setNoticesFailed] = useState(false);
  const [requests, setRequests] = useState<Request[]>();
  const [error, setError] = useState('');
  const [visitsFailed, setVisitsFailed] = useState(false);
  const [requestsFailed, setRequestsFailed] = useState(false);
  const week = currentWeek();
  const visitedDays = new Set(attendance?.week_days);
  const daysLogged = week.filter((day) => visitedDays.has(day.toISOString().slice(0, 10))).length;

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const controller = new AbortController();
    let timer: number | undefined;

    async function refresh() {
      window.clearTimeout(timer);
      const { data, error: failure } = await client.rpc('get_my_gym_pass').abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (failure) {
        setPass(null);
        setError('Your pass could not be loaded. Trying again…');
      } else {
        setPass(data as Pass);
        setError('');
      }
      const expires = (data as Pass | null)?.qr_expires_at;
      timer = window.setTimeout(() => void refresh(), expires
        ? Math.min(60_000, Math.max(100, Date.parse(expires) - Date.now() + 100)) : 60_000);
    }

    void refresh();
    void client.from('check_in_logs').select('id, checked_in_at, checked_out_at').order('checked_in_at', { ascending: false }).limit(10)
      .abortSignal(controller.signal).then(({ data, error }) => { if (!controller.signal.aborted) { setVisitsFailed(Boolean(error)); if (data) setVisits(data); } });
    void client.rpc('my_attendance_summary').abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      if (error) setVisitsFailed(true);
      else setAttendance(data as Attendance);
    });
    void client.from('equipment_items').select('id,name,zone,notice').eq('status','maintenance').order('zone')
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        if (error) setNoticesFailed(true);
        else setNotices(data as Notice[]);
      });
    void client.from('pass_requests').select('id, plan_name, approved_at, declined_at, hold_until').order('created_at', { ascending: false }).limit(10)
      .abortSignal(controller.signal).then(({ data, error }) => { if (!controller.signal.aborted) { setRequestsFailed(Boolean(error)); if (data) setRequests(data); } });
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  const activeQr = pass?.qr_token && pass.qr_expires_at && Date.parse(pass.qr_expires_at) > Date.now();

  return (
    <>
      <PortalHeader label="Member Portal">
        <Link to="/book" className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary hover:bg-on-primary-container">Book Pass</Link>
        <SignOutButton />
      </PortalHeader>
      <main id="portal-content" tabIndex={-1} className="portal-ui member-portal mx-auto grid max-w-7xl gap-gutter-lg px-gutter-lg py-gutter-xl">
        <section className="grid gap-gutter-xs">
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg" aria-label="Your gym pass">Welcome Back, {profile?.full_name?.split(' ')[0]}</h1>
          <span className="sr-only">Your gym pass</span>
          <p className="mt-gutter-xs break-words text-on-surface-variant">{profile?.full_name}</p>
        </section>
        <dl className="grid gap-gutter-md md:grid-cols-3">
          <div className="member-streak-card flex min-w-0 items-center justify-between gap-gutter-sm rounded-md border border-primary bg-surface-container p-gutter-lg">
            <div className="grid min-w-0 gap-gutter-xs">
              <dt className="font-label text-label-md text-primary">Current Gym Streak</dt>
              <dd className="break-words font-display text-headline-md tabular-nums text-on-surface">{attendance ? `${attendance.streak} ${attendance.streak === 1 ? 'Day' : 'Days'}` : '…'}</dd>
              <span className="text-body-sm text-on-surface-variant">Keep your streak going.</span>
            </div>
            <StreakMascot />
          </div>
          <OwnerMetric label="Total Gym Visits" value={attendance ? `${attendance.total_visits} ${attendance.total_visits===1?'Visit':'Visits'}` : '…'} />
          <OwnerMetric label="Gym Access" value={pass ? pass.access_expires_at ? manilaDateTime.format(new Date(pass.access_expires_at)) : pass.gym_access_until ?? 'No active pass' : '…'} />
        </dl>
        <div className="grid items-start gap-gutter-lg lg:grid-cols-[1fr_2fr]">
          <div className="grid min-w-0 gap-gutter-lg">
            <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
              <h2 className="font-headline text-headline-sm">My Check-in QR</h2>
              {pass && <div><StatusPill label={pass.gym_access_until ? 'Active access' : 'No active access'} tone={pass.gym_access_until ? 'primary' : 'warning'} /></div>}
            </div>
            {error ? <p role="alert" className="text-error">{error}</p> : !pass ? <p role="status">Loading your pass…</p> : (
              <>
                {activeQr && pass.qr_token ? (
                  <div className="mx-auto grid max-w-full gap-gutter-sm text-center">
                    <div className="mx-auto w-fit max-w-full rounded bg-white p-gutter-sm">
                      <QRCodeSVG value={pass.qr_token} size={220} marginSize={2} title="Scan at the Homies Gym front desk" className="h-auto max-w-full" />
                    </div>
                    <p>Show this QR at the front desk for gym access or a confirmed training session.</p>
                  </div>
                ) : pass.gym_access_until && <p>The QR is refreshing…</p>}
                <div className="grid gap-gutter-xs text-body-sm text-on-surface-variant">
                  <p>{pass.access_expires_at ? `Gym access until ${manilaDateTime.format(new Date(pass.access_expires_at))} (Manila time).` : pass.gym_access_until ? `Gym access until ${pass.gym_access_until} (Manila time).` : 'Request a daily or monthly pass for gym access.'}</p>
                  {pass.annual_membership_until && <p>Annual perks expire {pass.perks_expire_at ? manilaDateTime.format(new Date(pass.perks_expire_at)) : pass.annual_membership_until} (Manila time).</p>}
                </div>
              </>
            )}
          </section>
<section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
              <h2 className="font-headline text-headline-sm">Pass Booking Status</h2>
              {requestsFailed ? <p role="alert" className="text-error">Pass requests couldn’t be loaded.</p>
                : !requests ? <p role="status">Loading pass requests…</p>
                : requests.length ? <ul>{requests.map((request) => (
                  <li key={request.id} className="flex flex-wrap items-center justify-between gap-gutter-xs border-t border-outline-variant py-gutter-sm">
                    <span className="break-words">{request.plan_name}</span>
                    <StatusPill label={request.approved_at ? 'Approved' : request.declined_at ? 'Declined' :
                      request.hold_until && Date.parse(request.hold_until) <= Date.now() ? 'Expired' : 'Pending payment'} tone={request.approved_at ? 'primary' : 'warning'} />
                  </li>
                ))}</ul> : <p>No requests yet.</p>}
            </section>
<section className="grid gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <h2 className="font-headline text-headline-sm">Equipment Notices</h2>
          {noticesFailed ? <p role="alert" className="text-error">Maintenance notices couldn’t be loaded.</p>
            : !notices ? <p role="status">Loading notices…</p>
            : notices.length ? <ul className="grid gap-gutter-sm">{notices.map((item) => (
              <li key={item.id} className="break-words border-t border-outline-variant pt-gutter-sm">
                <p className="font-label">{item.name} · {item.zone}</p><p>{item.notice}</p>
              </li>
            ))}</ul> : <p>No active maintenance notices.</p>}
        </section>
          </div>
          <div className="grid min-w-0 gap-gutter-lg">
            <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-headline-sm">This Week’s Attendance</h2>
                {attendance && <p className="font-mono text-primary">{daysLogged} / 7 days logged</p>}
              </div>
              {visitsFailed ? <p role="alert" className="text-error">Attendance couldn’t be loaded.</p>
                : !attendance ? <p role="status">Loading attendance…</p>
                : <ul className="grid grid-cols-4 gap-1 sm:grid-cols-7">
                  {week.map((day) => {
                    const date = day.toISOString().slice(0, 10);
                    const logged = visitedDays.has(date);
                    return <li key={date} className="grid justify-items-center gap-gutter-xs rounded border border-outline-variant bg-surface py-gutter-sm">
                      <span className="font-label text-label-sm">{weekday.format(day)}</span>
                      <MaterialIcon name={logged ? 'check_circle' : 'radio_button_unchecked'} className={logged ? 'text-primary' : 'text-on-surface-variant'} />
                      <span className="sr-only">{logged ? 'Checked in' : 'No check-in'}</span>
                    </li>;
                  })}
                </ul>}
              {attendance && <p className="text-body-sm text-on-surface-variant">Current streak: {attendance.streak} {attendance.streak === 1 ? 'day' : 'days'} · {attendance.total_visits} total visits</p>}
            </section>
            <CoachAvailability />
            <TrainingRequests mode="customer" />
            <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <h2 className="font-headline text-headline-sm">Recent Check-ins</h2>
          {visitsFailed ? <p role="alert" className="text-error">Check-in history couldn’t be loaded.</p>
            : !visits ? <p role="status">Loading check-ins…</p>
            : visits.length ? <div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Date</th><th>Check-in Time</th><th>Checkout</th></tr></thead><tbody>{visits.map((visit) => (
              <tr key={visit.id} className="border-t border-outline-variant"><td className="py-gutter-md">{manilaDate.format(new Date(visit.checked_in_at))}</td><td>
                <time dateTime={visit.checked_in_at}>{manilaDateTime.format(new Date(visit.checked_in_at))}</time>
                </td><td>{visit.checked_out_at ? <time dateTime={visit.checked_out_at}>{manilaDateTime.format(new Date(visit.checked_out_at))}</time> : '—'}</td>
              </tr>
            ))}</tbody></table></div> : <p>No check-ins yet.</p>}
        </section>
          </div>
        </div>
      </main>
    </>
  );
}
