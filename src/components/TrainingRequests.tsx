import { useEffect, useState } from 'react';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaDateTime, trainingPackageName, trainingStatus, type TrainingRequest } from '../lib/trainingBooking';
import { StatusPill } from './StatusPill';

interface RequestRow extends TrainingRequest {
  coaches: { full_name: string } | null;
  users: { full_name: string; email: string } | null;
  trainer_bookings: { booking_date: string; start_time: string }[];
}

type Action = 'accept' | 'decline' | 'pay';

export function TrainingRequests({ mode }: { mode: 'customer' | 'coach' | 'admin' }) {
  const [rows, setRows] = useState<RequestRow[]>();
  const [selected, setSelected] = useState<RequestRow>();
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [day, setDay] = useState(() => manilaDate.format(new Date()));

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const controller = new AbortController();
    function refresh() {
      void client.from('training_requests')
        .select('id,package,price,hold_until,coach_accepted_at,approved_at,rejected_at,coaches(full_name),users(full_name,email),trainer_bookings(booking_date,start_time)')
        .order('created_at', { ascending: false }).limit(30).abortSignal(controller.signal)
        .then(({ data, error: failure }) => {
          if (controller.signal.aborted) return;
          if (failure) setError('Training bookings could not be loaded.');
          else {
            setRows((data ?? []) as unknown as RequestRow[]);
            setNow(Date.now());
          }
        });
    }
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  async function respond(id: string, action: Action) {
    if (!supabase || working) return;
    setWorking(true);
    setError('');
    setMessage('');
    try {
      const { data, error: failure } = await (action === 'pay'
        ? supabase.rpc('approve_coaching_payment',{ p_request_id: id })
        : supabase.rpc('respond_to_coaching',{ p_request_id: id,p_accept: action === 'accept' }));
      if (failure) {
        setError(failure.code === 'P0001' ? failure.message : 'The training request could not be updated.');
        return;
      }
      const request = data as TrainingRequest;
      setRows((items) => items?.map((item) => item.id === id ? { ...item,...request } : item));
      setSelected(undefined);
      setNow(Date.now());
    } finally {
      setWorking(false);
    }
  }

  async function setAvailability(available: boolean) {
    if (!supabase || working || !day) return;
    setWorking(true);
    setError('');
    setMessage('');
    try {
      const { error: failure } = await supabase.rpc('set_coach_day_available',{ p_day: day,p_available: available });
      if (failure) setError(failure.code === 'P0001' ? failure.message : 'The day could not be updated.');
      else setMessage(`${day} marked ${available ? 'available' : 'unavailable'}.`);
    } finally {
      setWorking(false);
    }
  }

  return (
    <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <h2 className="font-headline text-headline-sm">Personal training bookings</h2>
      {mode === 'coach' && (
        <div className="grid gap-gutter-sm border-b border-outline-variant pb-gutter-md">
          <label htmlFor="coach-day" className="font-label">Manage availability (Manila time)</label>
          <div className="flex flex-wrap gap-gutter-sm">
            <input id="coach-day" type="date" min={manilaDate.format(new Date())} value={day}
              onChange={(event) => setDay(event.target.value)} className="w-fit max-w-full rounded border-outline-variant bg-surface px-gutter-sm" />
            <button type="button" onClick={() => void setAvailability(false)} disabled={working || !day} className="text-primary underline">Block date</button>
            <button type="button" onClick={() => void setAvailability(true)} disabled={working || !day} className="text-primary underline">Open date</button>
          </div>
        </div>
      )}
      {selected && <div className="grid gap-gutter-sm rounded border border-primary p-gutter-md">
        <p>Confirm {formatPeso(selected.price)} received in person for {trainingPackageName(selected.package)}.</p>
        <div className="flex flex-wrap gap-gutter-sm">
          <button autoFocus type="button" disabled={working} onClick={() => setSelected(undefined)} className="rounded border border-outline-variant px-gutter-md py-gutter-sm">Cancel</button>
          <button type="button" disabled={working} onClick={() => void respond(selected.id,'pay')}
            className="rounded bg-primary px-gutter-md py-gutter-sm text-on-primary">Confirm training payment</button>
        </div>
      </div>}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert" className="text-error">{error}</p>}
      {!rows ? !error && <p role="status">Loading training bookings…</p> : !rows.length ? <p>No training bookings yet.</p>
        : <ul className="grid gap-gutter-md">
          {rows.map((row) => {
            const status = trainingStatus(row,now);
            return <li key={row.id} className="grid gap-gutter-sm border-t border-outline-variant pt-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <p>{trainingPackageName(row.package)} · {mode === 'coach' ? formatPeso(row.price) : row.coaches?.full_name}</p>
                <StatusPill label={status} tone={status === 'Confirmed' ? 'primary' : 'warning'} />
              </div>
              {mode === 'admin' && <p className="break-all">{row.users?.full_name} · {row.users?.email} · {formatPeso(row.price)}</p>}
              {mode !== 'coach' && <p className="break-all font-mono text-label-sm">{row.id}</p>}
              {['Pending coach','Pending payment'].includes(status) && <p>Hold ends {manilaDateTime.format(new Date(row.hold_until))} (Manila time)</p>}
              <ul>{[...row.trainer_bookings].sort((a,b) => (a.booking_date+a.start_time).localeCompare(b.booking_date+b.start_time))
                .map((slot) => <li key={slot.booking_date+slot.start_time}>
                  {manilaDateTime.format(new Date(`${slot.booking_date}T${slot.start_time}+08:00`))}
                </li>)}</ul>
              {mode === 'coach' && ['Pending coach','Pending payment'].includes(status) && (
                <div className="flex flex-wrap gap-gutter-sm">
                  {status === 'Pending coach' && <button disabled={working} type="button"
                    onClick={() => void respond(row.id,'accept')} className="text-primary underline">Accept sessions</button>}
                  <button disabled={working} type="button" onClick={() => void respond(row.id,'decline')}
                    className="text-error underline">Decline request</button>
                </div>
              )}
              {mode === 'admin' && status === 'Pending payment' && <button type="button" disabled={working}
                onClick={() => setSelected(row)} className="justify-self-start text-primary underline">Review training payment</button>}
            </li>;
          })}
        </ul>}
    </section>
  );
}
