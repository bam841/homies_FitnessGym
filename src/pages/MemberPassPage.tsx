import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { BRAND } from '../data/mockData';
import { SignOutButton } from '../components/SignOutButton';
import { TrainingRequests } from '../components/TrainingRequests';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface Pass {
  gym_access_until: string | null;
  annual_membership_until: string | null;
  qr_token: string | null;
  qr_expires_at: string | null;
}

interface Visit {
  id: number;
  checked_in_at: string;
}

interface Request {
  id: string;
  plan_name: string;
  approved_at: string | null;
}

const manilaTime = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });

export function MemberPassPage() {
  const { profile } = useAuth();
  const [pass, setPass] = useState<Pass | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [error, setError] = useState('');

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
        ? Math.min(60_000, Math.max(1_000, Date.parse(expires) - Date.now() + 1_000)) : 60_000);
    }

    void refresh();
    void client.from('check_in_logs').select('id, checked_in_at').order('checked_in_at', { ascending: false }).limit(10)
      .abortSignal(controller.signal).then(({ data }) => { if (data) setVisits(data); });
    void client.from('pass_requests').select('id, plan_name, approved_at').order('created_at', { ascending: false }).limit(10)
      .abortSignal(controller.signal).then(({ data }) => { if (data) setRequests(data); });
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  return (
    <main className="mx-auto grid min-h-screen max-w-xl content-start gap-gutter-lg px-gutter-lg py-gutter-xl">
      <header className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <Link to="/" className="font-display text-headline-sm uppercase italic text-primary">{BRAND.name}</Link>
        <SignOutButton />
      </header>
      <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <h1 className="font-display text-headline-lg-mobile uppercase">Your gym pass</h1>
        <p className="break-words">{profile?.full_name}</p>
        {error ? <p role="alert" className="text-error">{error}</p> : !pass ? <p role="status">Loading your pass…</p> : (
          <>
            <p>{pass.gym_access_until ? `Gym access until midnight at the start of ${pass.gym_access_until} (Manila time).` : 'You have no active gym access.'}</p>
            {pass.annual_membership_until && <p>Annual membership expires {pass.annual_membership_until}.</p>}
            {pass.qr_token && pass.qr_expires_at && Date.parse(pass.qr_expires_at) > Date.now() ? (
              <div className="w-fit max-w-full rounded bg-white p-gutter-sm">
                <QRCodeSVG value={pass.qr_token} size={220} marginSize={2} title="Scan at the Homies Gym front desk" className="h-auto max-w-full" />
              </div>
            ) : pass.gym_access_until && <p>Show your registered email at the front desk to check in.</p>}
          </>
        )}
        <Link to="/book" className="justify-self-start text-primary underline">Request a pass</Link>
      </section>
      <section className="grid gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <h2 className="font-headline text-headline-sm">Recent requests</h2>
        {requests.length ? <ul>{requests.map((request) => <li key={request.id} className="break-words py-gutter-xs">{request.plan_name} · {request.approved_at ? 'Approved' : 'Pending payment'}</li>)}</ul>
          : <p>No requests yet.</p>}
      </section>
      <section className="grid gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <h2 className="font-headline text-headline-sm">Recent check-ins</h2>
        {visits.length ? <ul>{visits.map((visit) => <li key={visit.id}>{manilaTime.format(new Date(visit.checked_in_at))}</li>)}</ul> : <p>No check-ins yet.</p>}
      </section>
      <TrainingRequests mode="customer" />
    </main>
  );
}
