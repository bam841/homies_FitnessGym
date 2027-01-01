import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { StatusPill } from './StatusPill';
import { PlanSelectionCard } from './PlanSelectionCard';
import { formatPeso } from '../hooks/useMembershipBooking';
import { MEMBERSHIP_PLANS } from '../data/mockData';
import { manilaDateTime } from '../lib/trainingBooking';
import { supabase } from '../lib/supabase';

interface Plan {
  id: number;
  name: string;
  code: string;
  kind: 'daily' | 'monthly' | 'annual';
  price: number;
}

interface PassReceipt {
  id: string;
  plan_name: string;
  price: number;
  approved_at: string | null;
  hold_until?: string;
}

const description: Record<Plan['kind'], string> = {
  daily: 'Gym access until the next Manila midnight after approval.',
  monthly: 'One calendar month of gym access.',
  annual: 'Club perks include locker use. Gym access is purchased separately.',
};

export function PassRequestPanel() {
  const [plans, setPlans] = useState<Plan[] | null>(null);
  const [selected, setSelected] = useState<number>();
  const [rate, setRate] = useState<'regular' | 'student'>('regular');
  const [draft, setDraft] = useState<{ planId: number; requestId: string }>();
  const [receipt, setReceipt] = useState<PassReceipt>();
  const [pending, setPending] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.rpc('available_gym_plans').abortSignal(controller.signal).then(({ data, error: failure }) => {
      if (controller.signal.aborted) return;
      if (failure) setError('The gym plans could not be loaded. Reload and try again.');
      else setPlans(data as Plan[]);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!receipt?.hold_until || receipt.approved_at) return;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(0, Date.parse(receipt.hold_until) - Date.now()));
    return () => window.clearTimeout(timer);
  }, [receipt]);

  const receiptExpired = !!receipt?.hold_until && !receipt.approved_at && Date.parse(receipt.hold_until) <= now;
  const visible = plans?.filter((plan) => (rate === 'regular' && plan.code === 'yearly') || plan.code.endsWith('-' + rate)) ?? [];
  const plan = visible.find((item) => item.id === selected) ?? visible[0];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !plan || pending) return;
    const request = draft?.planId === plan.id ? draft : { planId: plan.id, requestId: crypto.randomUUID() };
    setDraft(request);
    setPending(true);
    setError('');
    try {
      const { data, error: failure } = await supabase.rpc('request_gym_pass', {
        p_request_id: request.requestId,
        p_plan_id: request.planId,
      });
      if (failure) throw failure;
      setReceipt(data as PassReceipt);
      setNow(Date.now());
    } catch {
      setError('The request could not be confirmed. Try again or check your pass history.');
    } finally {
      setPending(false);
    }
  }

  if (plans === null) return <p role={error ? 'alert' : 'status'}>{error || 'Loading gym plans…'}</p>;

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-headline-sm">Choose your gym rate</h2>
        <div role="group" aria-label="Rate category" className="inline-flex gap-gutter-xs rounded border border-outline-variant p-gutter-xs">
          {(['regular', 'student'] as const).map((option) => (
            <button key={option} type="button" aria-pressed={rate === option}
              className={`rounded px-gutter-md py-gutter-xs font-label capitalize ${rate === option ? 'bg-primary text-on-primary' : 'hover:text-primary'}`}
              onClick={() => { setRate(option); setSelected(undefined); setReceipt(undefined); }}>
              {option} rate
            </button>
          ))}
        </div>
      </div>
      <div role="group" aria-label="Gym plan" className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
        {visible.map((item) => {
          const style = MEMBERSHIP_PLANS.find(({ key }) => key === (item.kind === 'annual' ? 'yearly' : item.kind));
          if (!style) return null;
          return (
            <PlanSelectionCard
              key={item.id}
              plan={{
                ...style,
                label: item.name,
                description: description[item.kind],
                footnote: item.kind === 'annual' ? 'Annual member perks' : 'Pay in person',
                badgeNote: undefined,
                regularPrice: item.price,
                studentPrice: item.price,
              }}
              rateCategory={rate}
              isSelected={plan?.id === item.id}
              onSelect={() => { setSelected(item.id); setReceipt(undefined); }}
            />
          );
        })}
      </div>
      {receipt ? (
        <section aria-label="Booking reference" className="grid gap-gutter-xs rounded-md border border-primary bg-surface-container p-gutter-lg">
          <p role="status">{receiptExpired ? 'The payment window has ended. Check your pass before creating a new request.' : 'Request submitted. Pay in person at the front desk.'}</p>
          {receipt.hold_until && !receipt.approved_at && !receiptExpired && <p>Cash confirmation is due by {manilaDateTime.format(new Date(receipt.hold_until))} (Manila time).</p>}
          <p>{receipt.plan_name} · {formatPeso(receipt.price)}</p>
          <p className="break-all font-mono">{receipt.id}</p>
          <StatusPill label={receipt.approved_at ? 'Approved' : receiptExpired ? 'Payment window ended' : 'Pending payment'} tone={receipt.approved_at ? 'primary' : 'warning'} />
          <div className="flex flex-wrap gap-gutter-md">
            <Link className="text-primary underline" to="/member/pass">View your pass</Link>
            {receiptExpired && <button type="button" className="text-primary underline" onClick={() => { setDraft(undefined); setReceipt(undefined); }}>
              Start a new request
            </button>}
          </div>
        </section>
      ) : (
        <section className="flex flex-wrap items-center justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg" aria-label="Pass booking summary">
          <div>
            <h3 className="font-headline text-headline-sm">Pass booking summary</h3>
            {plan && <p className="text-on-surface-variant">{plan.name} · {formatPeso(plan.price)} due at the gym</p>}
          </div>
          <button disabled={!plan || pending} className="rounded bg-primary px-gutter-lg py-gutter-sm font-label text-on-primary disabled:opacity-60">
            {pending ? 'Submitting…' : 'Request pass · Pay in person'}
          </button>
        </section>
      )}
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  );
}
