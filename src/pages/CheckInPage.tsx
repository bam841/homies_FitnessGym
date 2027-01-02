import { PortalSkeleton } from '../components/PortalSkeleton';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { MaterialIcon } from '../components/MaterialIcon';
import { StatusPill } from '../components/StatusPill';
import { manilaDate, manilaTime } from '../lib/trainingBooking';
import { PanelHeader } from '../components/PanelHeader';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface CheckIn {
  status: 'checked_in' | 'checked_out' | 'invalid_qr' | 'no_open_visit' | 'already_inside' | 'no_access';
  name?: string;
  access_type?: 'gym' | 'pt';
}

interface Visit {
  id: number;
  member_id?: string;
  display_id?: string;
  plan_name?: string;
  membership_status?: 'active' | 'expiring' | 'expired';
  checked_in_at: string;
  checked_out_at?: string | null;
  access_type?: 'gym' | 'pt' | null;
  customer?: { full_name: string } | null;
}

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const messages: Record<CheckIn['status'], string> = {
  checked_in: 'Check-in recorded.',
  checked_out: 'Checkout recorded.',
  invalid_qr: 'QR code expired or was already used. Ask the customer to refresh their pass.',
  no_open_visit: 'No open visit to check out.',
  already_inside: 'This customer already has an open visit.',
  no_access: 'No gym or personal training access at this time.'
};

export function CheckInPage() {
  const { profile } = useAuth();
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [checkout, setCheckout] = useState(false);
  const [camera, setCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [message, setMessage] = useState('');
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState<CheckIn>();
  const [history, setHistory] = useState<Visit[]>();
  const [historyError, setHistoryError] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'active' | 'expiring'>('all');
  const [refresh, setRefresh] = useState(0);
  const admin = profile?.role === 'admin';
  const inFlight = useRef(false);
  const lastScan = useRef({ value: '', time: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const controller = new AbortController();
    let request = 0;

    async function load() {
      const revision = ++request;
      const { data, error } = await client.from('check_in_logs')
        .select(admin ? 'id,checked_in_at,checked_out_at,access_type,customer:users!check_in_logs_member_id_fkey(full_name)' : 'id,checked_in_at')
        .or(`check_in_date.eq.${manilaDate.format(new Date())},and(access_type.not.is.null,checked_out_at.is.null)`).order('checked_in_at', { ascending: false }).limit(100)
        .abortSignal(controller.signal);
      if (controller.signal.aborted || revision !== request) return;
      if (error) setHistoryError('Today’s check-in history couldn’t be loaded.');
      else {
        setHistory((data ?? []) as unknown as Visit[]);
        setHistoryError('');
      }
    }

    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [admin, refresh]);

  async function checkIn(value: string) {
    const text = value.trim();
    if (!supabase || inFlight.current || !text) return;
    setResult(undefined);
    if (!uuid.test(text)) {
      setMessage('Scan a valid Homies QR code.');
      setInput('');
      return;
    }
    inFlight.current = true;
    setWorking(true);
    setMessage('');
    try {
      const { data, error } = await supabase.rpc('scan_gym_visit', { p_token: text, p_checkout: checkout });
      if (error) setMessage('Check-in could not be completed. Try again.');
      else {
        const result = data as CheckIn;
        setResult(result);
        if (result.status === 'checked_in' || result.status === 'checked_out') setRefresh((value) => value + 1);
        setMessage(result.name ? `${result.name}. ${messages[result.status]}` : messages[result.status]);
        setInput('');
      }
    } finally {
      inFlight.current = false;
      setWorking(false);
      if (!camera) inputRef.current?.focus();
    }
  }

  useEffect(() => {
    if (!camera) return;
    let cancelled = false;
    let cleanup: (() => Promise<void>) | undefined;

    void (async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        if (cancelled) return;
        const scanner = new Html5Qrcode('homies-check-in-camera');
        await scanner.start({ facingMode: 'environment' }, { fps: 8, qrbox: { width: 200, height: 200 } }, (value) => {
          if (cancelled) return;
          const now = Date.now();
          if (lastScan.current.value === value && now - lastScan.current.time < 2500) return;
          lastScan.current = { value, time: now };
          void checkIn(value);
        }, () => {});
        cleanup = async () => {
          await scanner.stop();
          scanner.clear();
        };
        if (cancelled) await cleanup();
      } catch {
        if (cancelled) return;
        setCamera(false);
        setCameraError('Camera unavailable. Use a keyboard scanner with the QR on the customer’s phone.');
        inputRef.current?.focus();
      }
    })();

    return () => {
      cancelled = true;
      if (cleanup) void cleanup().catch(() => {});
    };
  }, [camera, checkout]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void checkIn(input);
  }

  const admitted = result?.status === 'checked_in' || result?.status === 'checked_out';
  const filteredHistory = history?.filter(visit => {
    const matchesSearch = [visit.customer?.full_name, visit.display_id, visit.member_id]
      .some(value => value?.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (historyFilter === 'all' || historyFilter === 'active' && visit.membership_status === 'active' || historyFilter === 'expiring' && ['expiring', 'expired'].includes(visit.membership_status ?? ''));
  });

  return (
    <DashboardLayout searchPlaceholder="Search check-in logs by member name or ID…" searchAriaLabel="Search check-in history" searchValue={search} onSearchChange={setSearch}>
      <PanelHeader title="QR Check-in Log" subtitle="Scan a member QR code with the admin phone to verify identity and subscription status."
        showBackLink={admin} />
      <div className="grid items-start gap-gutter-lg lg:grid-cols-[2fr_3fr]">
        <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
            <h2 className="font-headline text-headline-sm">Admin QR Scanner</h2>
            <button type="button" className="rounded border border-outline-variant px-gutter-md py-gutter-sm hover:border-primary hover:text-primary"
              onClick={() => { setCameraError(''); setCamera((active) => !active); }}>
              {camera ? 'Stop camera' : 'Start camera'}
            </button>
          </div>
          <div role="group" aria-label="Scan mode" className="flex flex-wrap gap-gutter-xs">
            {[false, true].map((exit) => <button key={String(exit)} type="button" aria-pressed={checkout === exit}
              disabled={working} onClick={() => { setCamera(false); setCheckout(exit); setResult(undefined); setMessage(''); setInput(''); }}
              className={`rounded px-gutter-md py-gutter-sm font-label ${checkout === exit ? 'bg-primary text-on-primary' : 'border border-outline-variant hover:text-primary'}`}>
              {exit ? 'Checkout' : 'Entry'}
            </button>)}
          </div>
          <div className="grid min-h-[200px] place-items-center overflow-hidden rounded border border-outline-variant bg-surface p-gutter-md text-center">
            <div id="homies-check-in-camera" className={camera ? 'w-full max-w-sm overflow-hidden' : 'hidden'} />
            {!camera && (
              <div className="grid justify-items-center gap-gutter-sm text-on-surface-variant">
                <MaterialIcon name="qr_code_scanner" className="text-[56px] text-primary" />
                <p className="text-body-sm">Point the camera at a member QR pass, or scan with a USB or Bluetooth QR scanner.</p>
              </div>
            )}
          </div>
          {cameraError && <p role="alert" className="text-error">{cameraError}</p>}
          <form onSubmit={submit} className="grid gap-gutter-xs">
            <label htmlFor="check-in-code" className="font-label">QR scanner input</label>
            <div className="flex flex-wrap gap-gutter-sm">
              <input ref={inputRef} id="check-in-code" name="check-in-code" inputMode="none" value={input} onChange={(event) => setInput(event.target.value)}
                autoComplete="off" autoCapitalize="none" spellCheck={false}
                className="min-w-0 flex-[1_1_12rem] rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary" required />
              <button disabled={working} className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary hover:bg-on-primary-container disabled:opacity-60">
                {working ? 'Checking…' : 'Submit scan'}
              </button>
            </div>
          </form>
        </section>

        <section className="grid min-h-[220px] content-start gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
            <div className="flex items-center gap-gutter-md">
              {result && <span aria-hidden="true" className="grid size-14 place-items-center rounded-full border border-primary text-primary"><MaterialIcon name="badge" /></span>}
              <div><h2 className="font-headline text-headline-sm">{result?.name || 'Scan Result'}</h2>{result && <p className="font-mono text-body-sm text-on-surface-variant">ID: — · Plan: —</p>}</div>
            </div>
            {result && <StatusPill label={admitted ? result.status === 'checked_out' ? 'Checked out' : 'Active Subscription' : 'Scan declined'} tone={admitted ? 'primary' : 'error'} />}
          </div>
          {result && <div className="grid gap-gutter-md sm:grid-cols-3">
            {[['Subscription Plan', '—'], ['Expiration Date', '—'], ['Time Remaining', '—']].map(([label, value]) => <div key={label} className="grid gap-gutter-xs rounded border border-outline-variant bg-surface p-gutter-md"><span className="font-label text-label-sm uppercase text-on-surface-variant">{label}</span><span className="font-mono text-body-sm">{value}</span></div>)}
          </div>}
          <p role="status" className={`break-words rounded border p-gutter-md ${admitted ? 'border-primary/50 bg-primary/10' : 'border-outline-variant bg-surface'}`}>{working ? 'Verifying access…' : message || 'Scan a QR code to verify access.'}</p>
        </section>
      </div>
      <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm">Today's QR Check-in History</h2>
          <div role="group" aria-label="Filter check-in history" className="flex flex-wrap gap-gutter-xs">
            {(['all', 'active', 'expiring'] as const).map(value => <button key={value} type="button" aria-pressed={historyFilter === value} onClick={() => setHistoryFilter(value)}
              className={`rounded px-gutter-md py-gutter-xs font-label text-label-sm ${historyFilter === value ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>
              {value === 'all' ? 'All Scans' : value === 'active' ? 'Active' : 'Expiring / Expired'}
            </button>)}
          </div>
        </div>
        {historyError ? <p role="alert" className="text-error">{historyError}</p> : !history
          ? <PortalSkeleton label="Loading check-in history…" />
          : filteredHistory?.length ? (
            <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left">
              <thead><tr><th scope="col">Scan Time</th><th scope="col">Member ID</th>{admin && <th scope="col">Member Name</th>}<th scope="col">Plan</th><th scope="col">Subscription</th><th scope="col">Status</th></tr></thead>
              <tbody>{filteredHistory.map((visit) => (
                <tr key={visit.id} className="border-t border-outline-variant">
                  <td className="py-gutter-sm">
                    <time dateTime={visit.checked_in_at}>{manilaTime.format(new Date(visit.checked_in_at))}</time>
                    {visit.checked_out_at && <p className="text-body-sm text-on-surface-variant">Out <time dateTime={visit.checked_out_at}>{manilaTime.format(new Date(visit.checked_out_at))}</time></p>}
                  </td>
                  <td className="font-mono text-body-sm text-on-surface-variant">{visit.display_id ?? visit.member_id?.slice(0, 8).toUpperCase() ?? '—'}</td>
                  {admin && <td className="break-words">{visit.customer?.full_name ?? 'Customer unavailable'}</td>}
                  <td className="text-on-surface-variant">{visit.plan_name ?? '—'}</td>
                  <td className="font-mono text-body-sm">—</td>
                  <td><StatusPill label={visit.membership_status === 'expiring' ? 'Expiring Soon' : visit.membership_status === 'expired' ? 'Expired' : visit.checked_out_at ? 'Checked out' : visit.membership_status === 'active' ? 'Active' : 'Verified'} tone={visit.membership_status === 'expiring' || visit.membership_status === 'expired' ? 'error' : 'primary'} /></td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p>No matching check-ins.</p>}
      </section>
    </DashboardLayout>
  );
}
