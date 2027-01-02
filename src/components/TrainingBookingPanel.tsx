import { PortalSkeleton } from './PortalSkeleton';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TRAINER_PACKAGES, type TrainerPackageKey } from '../data/mockData';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaDateTime, manilaTime, trainingStatus, type TrainingRequest } from '../lib/trainingBooking';
import { BookingCalendar } from './BookingCalendar';
import { useCoachSlots } from '../hooks/useCoachSlots';
import { TrainerBookingSelector } from './TrainerBookingSelector';

interface Coach {
  id: string;
  slug: string;
  full_name: string;
  specialty: string;
  is_available: boolean;
}

export function TrainingBookingPanel() {
  const [params] = useSearchParams();
  const requestedPackage = params.get('pt');
  const [pkg, setPkg] = useState<TrainerPackageKey>(requestedPackage === 'single' || requestedPackage === 'promo12' ? requestedPackage : 'none');
  const [coachSlug, setCoachSlug] = useState(params.get('trainer'));
  const [rates, setRates] = useState<Record<string, number>>();
  const [ratesError, setRatesError] = useState('');
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState<{ fingerprint: string; id: string }>();
  const [receipt, setReceipt] = useState<TrainingRequest>();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [now, setNow] = useState(Date.now);
  const coach = coaches.find((item) => item.slug === coachSlug && item.is_available);
  const { slots, error: slotError } = useCoachSlots(pkg !== 'none' && !receipt ? coach?.id : undefined, day, refresh);
  const limit = pkg === 'promo12' ? 12 : 1;

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('coaching_rates').select('package,price').abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      if (error) setRatesError('Training rates could not be loaded. Reload to try again.');
      else setRates(Object.fromEntries((data ?? []).map(({ package: name, price }) => [name, Number(price)])));
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!supabase || pkg === 'none') return;
    const controller = new AbortController();
    void supabase.from('coaches').select('id,slug,full_name,specialty,is_available').order('full_name')
      .abortSignal(controller.signal).then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure) setError('The coach roster could not be loaded.');
        else setCoaches(data ?? []);
      });
    return () => controller.abort();
  }, [pkg]);

  useEffect(() => {
    if (!receipt || !supabase) return;
    const client = supabase;
    const sync = () => {
      setNow(Date.now());
      void client.from('training_requests').select('*').eq('id',receipt.id).maybeSingle<TrainingRequest>()
        .then(({ data }) => { if (data) setReceipt(data); });
    };
    const timer = window.setInterval(sync, 15_000);
    return () => window.clearInterval(timer);
  }, [receipt?.id]);

  const changePackage = (next: TrainerPackageKey) => {
    setPkg(next);
    setSelected([]);
    setReceipt(undefined);
    setError('');
  };

  function selectSlot(start: string) {
    if (selected.includes(start)) setSelected(selected.filter((value) => value !== start));
    else if (limit === 1) setSelected([start]);
    else if (selected.length < limit) setSelected([...selected,start].sort());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !coach || pkg === 'none' || rates?.[pkg] === undefined || selected.length !== limit || pending) return;
    const fingerprint = JSON.stringify([coach.id,pkg,selected]);
    const id = draft?.fingerprint === fingerprint ? draft.id : crypto.randomUUID();
    setDraft({ fingerprint,id });
    setPending(true);
    setError('');
    try {
      const { data,error: failure } = await supabase.rpc('request_coaching', {
        p_request_id: id,p_coach: coach.id,p_package: pkg,p_starts: selected,
      });
      if (failure) {
        setError(failure.code === 'P0001' || failure.code === '22023' ? failure.message : 'We couldn’t confirm the request. Try again.');
        setRefresh((value) => value+1);
      } else {
        setReceipt(data as TrainingRequest);
        setNow(Date.now());
      }
    } finally {
      setPending(false);
    }
  }

  if (!rates) return <p role={ratesError ? 'alert' : 'status'}>{ratesError || 'Loading training rates…'}</p>;
  const packages = TRAINER_PACKAGES.filter(({ key }) => key === 'none' || rates[key] !== undefined).map((option) => ({
    ...option,
    price: option.key === 'none' ? 0 : rates[option.key],
    priceFormatted: formatPeso(option.key === 'none' ? 0 : rates[option.key]),
    badge: option.key === 'promo12' && rates.single * 12 > rates.promo12
      ? `Save ${formatPeso(rates.single * 12 - rates.promo12)}` : undefined,
  }));

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-gutter-md">
      <fieldset disabled={pending} className="min-w-0">
        <TrainerBookingSelector
          trainerPackages={packages}
          trainerPackageKey={pkg}
          onSelectTrainerPackage={changePackage}
          trainers={coaches.map((item) => ({
            id: item.slug,name: item.full_name,role: item.specialty,available: item.is_available,
            initials: item.full_name.replace(/^Coach\s+/i,'').split(/\s+/).slice(0,2).map((part) => part[0]).join(''),
          }))}
          selectedTrainerId={coachSlug}
          onSelectTrainer={(slug) => { setCoachSlug(slug); setSelected([]); setReceipt(undefined); setError(''); }}
        >
      {pkg !== 'none' && rates[pkg] !== undefined && coach && !receipt && (
        <section className="grid gap-gutter-md border-t border-outline-variant pt-gutter-md">
          <h3 className="font-headline text-headline-sm">2. {coach.full_name} — Synced Availability</h3>
          <div className="grid items-start gap-gutter-lg">
            <BookingCalendar id="training-day" coachId={coach.id} day={day} onChange={setDay} disabled={pending}>
            <div className="grid gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md">
              <h4 className="font-label">Choose two-hour sessions</h4>
              {slotError ? <p role="alert" className="text-error">{slotError}</p> : day && (slots === null
                ? <PortalSkeleton label="Loading available times…" />
                : slots.length ? (
                  <div role="group" aria-label="Available training times" className="grid gap-gutter-xs">
                    {slots.map((start) => {
                      const checked = selected.includes(start);
                      const overlaps = limit > 1 && selected.some((value) => Math.abs(Date.parse(value)-Date.parse(start)) < 7_200_000);
                      return <button key={start} type="button" aria-pressed={checked}
                        disabled={pending || (!checked && limit > 1 && (overlaps || selected.length >= limit))}
                        onClick={() => selectSlot(start)}
                        className={`flex justify-between rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs text-body-sm disabled:opacity-50 ${checked ? 'bg-primary text-on-primary' : 'text-primary'}`}>
                        {manilaTime.format(new Date(start))}
                      </button>;
                    })}
                  </div>
                ) : <p role="status">No open sessions on this date.</p>)}
            </div>
            </BookingCalendar>
          </div>
          <p role="status">{selected.length} of {limit} sessions selected · {formatPeso(rates[pkg])} payable in person</p>
          {!!selected.length && <ul className="grid gap-gutter-xs">
            {selected.map((start) => <li key={start} className="flex flex-wrap items-center gap-gutter-sm">
              {manilaDateTime.format(new Date(start))}
              <button type="button" disabled={pending} onClick={() => selectSlot(start)}
                aria-label={`Remove session ${manilaDateTime.format(new Date(start))}`} className="text-primary underline">Remove</button>
            </li>)}
          </ul>}
          <button disabled={pending || selected.length !== limit} className="justify-self-start rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary disabled:opacity-60">
            {pending ? 'Requesting…' : 'Request trainer'}
          </button>
        </section>
      )}
        </TrainerBookingSelector>
      </fieldset>
      {receipt && (
        <section aria-label="Training booking reference" className="grid gap-gutter-xs rounded-md border border-primary bg-surface-container p-gutter-lg">
          <p role="status">{trainingStatus(receipt,now)} · {formatPeso(receipt.price)}</p>
          <p>Coach approval and in-person payment confirmation are due by {manilaDateTime.format(new Date(receipt.hold_until))} (Manila time).</p>
          <p className="break-all font-mono">{receipt.id}</p>
          <Link to="/member/pass" className="justify-self-start text-primary underline">View your bookings</Link>
          {['Declined', 'Expired'].includes(trainingStatus(receipt, now)) && (
            <button type="button" className="justify-self-start text-primary underline"
              onClick={() => { setDraft(undefined); setReceipt(undefined); setSelected([]); }}>Choose new sessions</button>
          )}
        </section>
      )}
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  );
}
