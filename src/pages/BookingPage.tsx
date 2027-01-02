import { PortalSkeleton } from '../components/PortalSkeleton';
import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { formatPeso } from '../hooks/useMembershipBooking';
import { manilaDateTime } from '../lib/trainingBooking';
import { OwnerPanel, ownerAction, ownerInput } from '../components/OwnerPanel';
import { PlanSelectionCard } from '../components/PlanSelectionCard';
import { MEMBERSHIP_PLANS } from '../data/mockData';
import { CoachAvailability } from '../components/CoachAvailability';
import { supabase } from '../lib/supabase';

interface PassRequest {
  id: string;
  plan_name: string;
  price: number;
  approved_at: string | null;
  declined_at?: string | null;
  hold_until?: string;
  users: { full_name: string; email: string } | null;
}

export function BookingPage() {
  const [plans, setPlans] = useState<{ id: number; name: string; kind: string; price: number; code: string }[]>([]);
  const [planId, setPlanId] = useState<number>();
  const [rows, setRows] = useState<PassRequest[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PassRequest>();
  const [working, setWorking] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [memberName, setMemberName] = useState('');
  const [contact, setContact] = useState('');
  const [startDate, setStartDate] = useState('');
  const [checkInWindow, setCheckInWindow] = useState('morning');
  const [paymentMethod, setPaymentMethod] = useState('GCash');
  const [bookingPreview, setBookingPreview] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('pass_requests').select('id, plan_name, price, approved_at, declined_at, hold_until, users(full_name, email)')
      .order('created_at', { ascending: false }).limit(100).abortSignal(controller.signal)
      .then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        setLoading(false);
        if (failure) setError(
          ['42703','PGRST204'].includes(failure.code)
            ? 'The booking ledger requires the prepared pass-terms migration on this environment.'
            : `The booking ledger could not be loaded. ${failure.message}`
        );
        else setRows((data ?? []) as unknown as PassRequest[]);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.rpc('available_gym_plans').abortSignal(controller.signal).then(({data}) => {
      if (data && !controller.signal.aborted) setPlans(data);
    });
    return () => controller.abort();
  }, []);
  const catalog = plans.filter((plan) => plan.code.endsWith('-regular') || plan.code === 'yearly');
  const plan = catalog.find(({id}) => id === planId) ?? catalog.find(({kind}) => kind === 'monthly') ?? catalog[0];

  async function settle(decline = false) {
    if (!supabase || !selected || working) return;
    setWorking(true);
    setError('');
    try {
      const { error: failure } = await supabase.rpc(decline ? 'decline_gym_pass' : 'approve_gym_pass', { p_request_id: selected.id });
      if (failure) {
        setError(failure.code === 'P0001' ? failure.message : 'Payment could not be confirmed. Try again.');
        return;
      }
      setRows((items) => items.map((item) => item.id === selected.id
        ? { ...item, [decline ? 'declined_at' : 'approved_at']: new Date().toISOString() } : item));
      setSelected(undefined);
    } finally {
      setWorking(false);
    }
  }

  const terms = search.trim().toLowerCase();
  const matches = rows.filter((row) => [row.id, row.plan_name, row.users?.full_name, row.users?.email]
    .some((value) => value?.toLowerCase().includes(terms)));

  function status(row: PassRequest) {
    if (row.approved_at) return 'Approved';
    if (row.declined_at) return 'Declined';
    return row.hold_until && Date.parse(row.hold_until) <= now ? 'Expired' : 'Pending';
  }

  return (
    <DashboardLayout searchPlaceholder="Search member bookings, passes, or dates…" searchAriaLabel="Search bookings"
      searchValue={search} onSearchChange={setSearch}>
      <div className="grid min-w-0 gap-gutter-lg">
        <PanelHeader title="Membership Booking" subtitle="Book a Daily, Monthly, or Annual gymnasium pass with instant floor check-in." />
        <div className="grid gap-gutter-md md:grid-cols-3">
          {catalog.map((item) => {
            const style = MEMBERSHIP_PLANS.find(({key}) => key === (item.kind === 'annual' ? 'yearly' : item.kind));
            return style && <PlanSelectionCard key={item.id} plan={{...style, label:item.name, regularPrice:item.price, studentPrice:item.price,
              description:item.kind === 'annual' ? 'Annual locker perks. Gym access is purchased separately.' : item.kind === 'monthly' ? 'One calendar month of gym access.' : 'Gym access until the following Manila midnight.', badgeNote:undefined}}
              rateCategory="regular" isSelected={plan?.id === item.id} onSelect={() => setPlanId(item.id)} />;
          })}
        </div>
        <div className="grid items-start gap-gutter-lg lg:grid-cols-3">
          <div className="lg:col-span-2"><OwnerPanel title="Member Booking Details">
            <form className="grid gap-gutter-md" onSubmit={(event) => {
              event.preventDefault();
              setBookingPreview(`${memberName} · ${plan?.name ?? 'Selected pass'} · ${startDate}`);
            }}>
              <div className="grid gap-gutter-md sm:grid-cols-2">
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Member Full Name<input className={ownerInput+' text-body-md text-on-surface'} value={memberName} onChange={(event) => setMemberName(event.target.value)} placeholder="e.g. Marco Santos" required /></label>
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Mobile Number or Email<input className={ownerInput+' text-body-md text-on-surface'} value={contact} onChange={(event) => setContact(event.target.value)} placeholder="e.g. +63 917 555 0142" required /></label>
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Membership Duration<select className={ownerInput+' text-body-md text-on-surface'} value={plan?.id ?? ''} onChange={(event) => setPlanId(Number(event.target.value))}>{catalog.map((item) => <option key={item.id} value={item.id}>{item.name} — {formatPeso(item.price)}</option>)}</select></label>
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Start Date<input className={ownerInput+' text-body-md text-on-surface'} type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required /></label>
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Preferred Check-in Window<select className={ownerInput+' text-body-md text-on-surface'} value={checkInWindow} onChange={(event) => setCheckInWindow(event.target.value)}><option value="morning">Morning (5:00 AM – 11:00 AM)</option><option value="afternoon">Afternoon (11:00 AM – 5:00 PM)</option><option value="evening">Evening (5:00 PM – 11:00 PM)</option></select></label>
                <label className="grid gap-gutter-xs text-label-md text-on-surface-variant">Payment Method<select className={ownerInput+' text-body-md text-on-surface'} value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}><option>GCash</option><option>Cash at the gym</option></select></label>
              </div>
              <div className="flex justify-end border-t border-outline-variant pt-gutter-md"><button type="submit" className={ownerAction}>Confirm Membership Booking</button></div>
              {bookingPreview && <p role="status" className="text-body-sm text-primary">Booking preview: {bookingPreview}. This session preview has not been saved.</p>}
            </form>
          </OwnerPanel></div>
          <OwnerPanel title="Booking Summary">
            <dl className="grid gap-gutter-md">
              <div className="flex justify-between gap-gutter-sm"><dt>Selected plan</dt><dd>{plan?.name ?? 'Loading…'}</dd></div>
              <div className="flex justify-between gap-gutter-sm"><dt>Access duration</dt><dd>{plan?.kind === 'annual' ? '365 Days' : plan?.kind === 'monthly' ? '30 Days' : '1 Day'}</dd></div>
              <div className="flex justify-between gap-gutter-sm"><dt>Start date</dt><dd>{startDate || 'Choose a date'}</dd></div>
              <div className="flex justify-between gap-gutter-sm"><dt>Facility access</dt><dd className="text-primary">All Zones Included</dd></div>
              <div className="flex justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md"><dt>Total due</dt><dd className="font-display text-headline-md text-primary">{formatPeso(plan?.price ?? 0)}</dd></div>
            </dl>
          </OwnerPanel>
        </div>
        <CoachAvailability />
        {selected && (
          <section aria-label="Confirm in-person payment" className="grid gap-gutter-sm rounded-md border border-primary bg-surface-container p-gutter-lg">
            <h2 className="font-headline text-headline-sm">Confirm in-person payment</h2>
            <p>{status(selected) === 'Pending' ? `Confirm ${formatPeso(selected.price)} received for ${selected.users?.full_name ?? 'this customer'} · ${selected.plan_name}.` : 'This request is closed.'}</p>
            <div className="flex flex-wrap gap-gutter-md">
              <button autoFocus type="button" onClick={() => setSelected(undefined)} disabled={working} className="rounded border border-outline-variant px-gutter-md py-gutter-sm">Cancel</button>
              <button type="button" disabled={working || status(selected) !== 'Pending'} onClick={() => void settle()}
                className="rounded bg-primary px-gutter-md py-gutter-sm text-on-primary disabled:opacity-60">{working ? 'Confirming…' : 'Confirm payment'}</button>
              <button type="button" disabled={working || status(selected) !== 'Pending'} onClick={() => void settle(true)} className="text-error underline">Decline request</button>
            </div>
          </section>
        )}
        {error && <p role="alert" className="text-error">{error}</p>}
        {loading && <PortalSkeleton label="Loading bookings…" />}
        {!loading && [
          { title: 'Pending Pass Requests', pending: true, items: matches.filter((row) => status(row) === 'Pending') },
          { title: 'Recent Pass Decisions', pending: false, items: matches.filter((row) => status(row) !== 'Pending') },
        ].map(({ title, pending, items }) => (
          <section key={title} aria-label={title} className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
            <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
              <h2 className="font-headline text-headline-sm">{title}</h2>
              {pending && <StatusPill label={`${items.length} awaiting payment`} tone="warning" />}
            </div>
            {items.length ? (
              <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} table`}>
                <table className="w-full text-left">
                  <thead><tr><th scope="col">Customer</th><th scope="col">Pass</th><th scope="col">Amount</th><th scope="col">{pending ? 'Action' : 'Status'}</th></tr></thead>
                  <tbody>
                    {items.map((row) => (
                      <tr key={row.id} className="border-t border-outline-variant">
                        <td className="py-gutter-sm pr-gutter-sm">
                          <p>{row.users?.full_name}</p><p className="text-body-sm text-on-surface-variant">{row.users?.email}</p>
                          <p className="break-all font-mono text-label-sm">{row.id}</p>
                          {pending && row.hold_until && <p className="text-body-sm text-on-surface-variant">Due {manilaDateTime.format(new Date(row.hold_until))} Manila</p>}
                        </td>
                        <td className="pr-gutter-sm">{row.plan_name}</td>
                        <td className="pr-gutter-sm tabular-nums">{formatPeso(row.price)}</td>
                        <td>{pending ? (
                          <button type="button" onClick={() => setSelected(row)} disabled={working}
                            className="whitespace-nowrap text-primary underline">Review payment</button>
                        ) : <StatusPill label={status(row)} tone={row.approved_at ? 'primary' : 'warning'} />}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : !error && <p>{pending ? 'No matching pending pass requests.' : 'No matching decisions.'}</p>}
          </section>
        ))}
      </div>
    </DashboardLayout>
  );
}

export default BookingPage;
