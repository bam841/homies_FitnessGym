import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { TRAINER_PACKAGES, type TrainerPackageKey } from '../data/mockData';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaDateTime, manilaTime, trainingStatus, type TrainingRequest } from '../lib/trainingBooking';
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
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [slots, setSlots] = useState<string[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [draft, setDraft] = useState<{ fingerprint: string; id: string }>();
  const [receipt, setReceipt] = useState<TrainingRequest>();
  const [error, setError] = useState('');
  const [slotError, setSlotError] = useState('');
  const [pending, setPending] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [now, setNow] = useState(Date.now);
  const coach = coaches.find((item) => item.slug === coachSlug && item.is_available);
  const coachId = coach?.id;
  const limit = pkg === 'promo12' ? 12 : 1;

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
    if (!supabase || pkg === 'none' || !coachId || !day) return;
    const client = supabase;
    const controller = new AbortController();
    setSlots(null);
    setSlotError('');
    function load() {
      void client.rpc('available_coach_slots',{ p_coach: coachId,p_day: day })
        .abortSignal(controller.signal).then(({ data, error: failure }) => {
          if (controller.signal.aborted) return;
          if (failure) setSlotError('Availability could not be loaded. Try another date or refresh.');
          else {
            setSlotError('');
            setSlots((data as { starts_at: string }[]).map((slot) => slot.starts_at));
          }
        });
    }
    load();
    const timer = window.setInterval(load, 30_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [coachId, day, pkg, refresh]);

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
    if (!supabase || !coach || pkg === 'none' || selected.length !== limit || pending) return;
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

  return (
    <form onSubmit={(event) => void submit(event)} className="grid gap-gutter-md">
      <fieldset disabled={pending} className="min-w-0">
        <TrainerBookingSelector
          trainerPackages={TRAINER_PACKAGES}
          trainerPackageKey={pkg}
          onSelectTrainerPackage={changePackage}
          trainers={coaches.map((item) => ({
            id: item.slug,name: item.full_name,role: item.specialty,available: item.is_available,
            initials: item.full_name.replace(/^Coach\s+/i,'').split(/\s+/).slice(0,2).map((part) => part[0]).join(''),
          }))}
          selectedTrainerId={coachSlug}
          onSelectTrainer={(slug) => { setCoachSlug(slug); setSelected([]); setReceipt(undefined); setError(''); }}
        />
      </fieldset>
      {pkg !== 'none' && coach && !receipt && (
        <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <h3 className="font-headline text-headline-sm">Choose two-hour sessions</h3>
          <label htmlFor="training-day" className="font-label">Training date (Manila time)</label>
          <input id="training-day" type="date" min={manilaDate.format(new Date())} value={day} required disabled={pending}
            onChange={(event) => setDay(event.target.value)}
            className="w-fit max-w-full rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm focus:border-primary focus:ring-primary" />
          {slotError ? <p role="alert" className="text-error">{slotError}</p> : day && (slots === null
            ? <p role="status">Loading available times…</p>
            : slots.length ? (
              <div role="group" aria-label="Available training times" className="flex flex-wrap gap-gutter-sm">
                {slots.map((start) => {
                  const checked = selected.includes(start);
                  const overlaps = limit > 1 && selected.some((value) => Math.abs(Date.parse(value)-Date.parse(start)) < 7_200_000);
                  return <button key={start} type="button" aria-pressed={checked}
                    disabled={pending || (!checked && limit > 1 && (overlaps || selected.length >= limit))}
                    onClick={() => selectSlot(start)}
                    className={`rounded border border-primary px-gutter-md py-gutter-sm disabled:opacity-50 ${checked ? 'bg-primary text-on-primary' : 'text-primary'}`}>
                    {manilaTime.format(new Date(start))}
                  </button>;
                })}
              </div>
            ) : <p role="status">No open sessions on this date.</p>)}
          <p role="status">{selected.length} of {limit} sessions selected</p>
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
      {receipt && (
        <section aria-label="Training booking reference" className="grid gap-gutter-xs rounded-md border border-primary bg-surface-container p-gutter-lg">
          <p role="status">{trainingStatus(receipt,now)} · {formatPeso(receipt.price)}</p>
          <p>Coach approval and in-person payment confirmation are due by {manilaDateTime.format(new Date(receipt.hold_until))} (Manila time).</p>
          <p className="break-all font-mono">{receipt.id}</p>
          <Link to="/member/pass" className="justify-self-start text-primary underline">View your bookings</Link>
        </section>
      )}
      {error && <p role="alert" className="text-error">{error}</p>}
    </form>
  );
}
