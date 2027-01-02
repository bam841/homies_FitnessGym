import { PortalSkeleton } from './PortalSkeleton';
import { useEffect, useState } from 'react';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaDateTime, trainingPackageName, trainingStatus, type TrainingRequest } from '../lib/trainingBooking';
import { BookingCalendar } from './BookingCalendar';
import { StatusPill } from './StatusPill';

interface RequestRow extends TrainingRequest {
  coaches: { full_name: string } | null;
  users: { full_name: string; email: string } | null;
  trainer_bookings: { id: string; booking_date: string; start_time: string; end_time: string; status: string }[];
}

type Action = 'accept' | 'decline' | 'pay';

export function TrainingRequests({ mode, compact = false }: { mode: 'customer' | 'coach' | 'admin'; compact?: boolean }) {
  const [expanded, setExpanded] = useState<string>();
  const [clientFilter, setClientFilter] = useState('all');
  const [clientSearch, setClientSearch] = useState('');
  const [rows, setRows] = useState<RequestRow[]>();
  const [clientNames, setClientNames] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<RequestRow>();
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now);
  const [calendarError, setCalendarError] = useState('');
  const [calendarRevision, setCalendarRevision] = useState(0);
  const [day, setDay] = useState(() => manilaDate.format(new Date()));

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const controller = new AbortController();
    function refresh() {
      if (mode === 'coach') {
        void client.rpc('coach_client_names').abortSignal(controller.signal).then(({ data }) => {
          if (data && !controller.signal.aborted) setClientNames(Object.fromEntries(
            (data as { request_id: string; client_name: string }[]).map(({ request_id, client_name }) => [request_id, client_name]),
          ));
        });
      }
      void client.from('training_requests')
        .select('id,package,price,hold_until,coach_accepted_at,approved_at,rejected_at,coaches(full_name),users(full_name,email),trainer_bookings(id,booking_date,start_time,end_time,status)')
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
  }, [mode]);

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

  async function recordAttendance(requestId: string, bookingId: string, attended: boolean) {
    if (!supabase || working) return;
    setWorking(true);
    setError('');
    try {
      const { data, error: failure } = await supabase.rpc('record_coaching_attendance', { p_booking_id: bookingId, p_attended: attended });
      if (failure) setError(failure.message);
      else setRows((current) => current?.map((row) => row.id === requestId ? {
        ...row, trainer_bookings: row.trainer_bookings.map((slot) => slot.id === bookingId ? { ...slot, status: data as string } : slot),
      } : row));
    } finally {
      setWorking(false);
    }
  }

  async function setAvailability(available: boolean) {
    if (!supabase || working || !day) return;
    setWorking(true);
    setCalendarError('');
    setMessage('');
    try {
      const { error: failure } = await supabase.rpc('set_coach_day_available', { p_day: day, p_available: available });
      if (failure) setCalendarError(failure.code === 'P0001' ? failure.message : 'The day could not be updated.');
      else {
        setMessage(`${day} marked ${available ? 'available' : 'unavailable'}.`);
        setCalendarRevision((value) => value + 1);
      }
    } finally {
      setWorking(false);
    }
  }

  const scheduled = mode === 'coach' ? (rows ?? []).filter((row) => row.approved_at)
    .flatMap((row) => row.trainer_bookings
      .filter((slot) => slot.booking_date === day)
      .map((slot) => ({ ...slot, requestId: row.id, package: row.package })))
    .sort((a, b) => a.start_time.localeCompare(b.start_time)) : [];
  const pendingCount = rows?.filter((row) => trainingStatus(row, now) === 'Pending coach').length;
  const orderedRows = mode === 'coach' ? [...(rows ?? [])].sort((a, b) =>
    Number(trainingStatus(b, now) === 'Pending coach') - Number(trainingStatus(a, now) === 'Pending coach')) : rows;

  if (compact) return <div className="grid gap-gutter-sm border-t border-outline-variant pt-gutter-md">
    <h3 className="font-label text-label-sm uppercase text-on-surface-variant">Personal Training Bookings</h3>
    {error && <p role="alert">{error}</p>}
    {!rows ? <PortalSkeleton label="Loading training bookings…" /> : !rows.length ? <p>No training bookings yet.</p> : rows.map(row => <details key={row.id} className="rounded border border-outline-variant bg-surface p-gutter-sm">
      <summary className="cursor-pointer text-label-md"><span>{trainingPackageName(row.package)} · {row.coaches?.full_name}</span><span className="ml-2 text-primary">{trainingStatus(row,now)}</span></summary>
      <p className="my-2 break-all font-mono text-body-sm text-on-surface-variant">{row.id}</p>
      <ul className="grid gap-1 text-body-sm text-on-surface-variant">{row.trainer_bookings.map(slot=><li key={slot.id}>{manilaDateTime.format(new Date(`${slot.booking_date}T${slot.start_time}+08:00`))} · {slot.status}</li>)}</ul>
    </details>)}
  </div>;

  return (
    <>
      {mode === 'coach' && rows && <dl className="coach-metrics grid gap-gutter-md md:grid-cols-3">
        {[
          ['Total Assigned Clients',`${rows.filter((row)=>row.approved_at).length} Clients`],
          ['Sessions on Selected Date',`${scheduled.length} Sessions`],
          ['Pending Requests',`${pendingCount ?? 0} ${(pendingCount ?? 0)===1?'Request':'Requests'}`],
        ].map(([label,value])=><div key={label} className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <dt className="font-label text-label-sm text-on-surface-variant">{label}</dt><dd className="mt-gutter-sm font-display text-headline-lg">{value}</dd>
        </div>)}
      </dl>}
      {mode === 'coach' && (
        <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm">Availability Calendar</h2>
            {pendingCount !== undefined && <StatusPill label={`${pendingCount} awaiting your response`} tone={pendingCount ? 'warning' : 'primary'} />}
          </div>
          <div className="grid items-start gap-gutter-md">
            <BookingCalendar id="coach-day" managed revision={calendarRevision} day={day} disabled={working} onChange={(date) => {
              setDay(date);
              setMessage('');
              setCalendarError('');
            }}>
            <div className="grid gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-md">
              <h3 className="font-label">Confirmed Sessions</h3>
              {error ? <p>Session availability couldn’t be loaded.</p> : !rows ? <PortalSkeleton label="Loading sessions…" />
                : scheduled.length ? <ul>{scheduled.map((slot) => (
                  <li key={slot.requestId + slot.start_time} className="border-t border-outline-variant py-gutter-sm">
                    {manilaDateTime.format(new Date(`${slot.booking_date}T${slot.start_time}+08:00`))} · {trainingPackageName(slot.package)}
                  </li>
                ))}</ul> : <p>{day ? 'No confirmed sessions on this date.' : 'Select a date.'}</p>}
              <div className="flex flex-wrap gap-gutter-md">
                <button type="button" onClick={() => void setAvailability(false)} disabled={working || !day} className="text-primary underline disabled:opacity-50">Block date</button>
                <button type="button" onClick={() => void setAvailability(true)} disabled={working || !day} className="text-primary underline disabled:opacity-50">Open date</button>
              </div>
              {message && <p role="status">{message}</p>}
              {calendarError && <p role="alert" className="text-error">{calendarError}</p>}
            </div>
            </BookingCalendar>
          </div>
        </section>
      )}
      <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <h2 className="font-headline text-headline-sm">{mode === 'coach' ? 'My Coaching Clients' : 'Personal Training Bookings'}</h2>
        {selected && <div className="grid gap-gutter-sm rounded border border-primary p-gutter-md">
          <p>Confirm {formatPeso(selected.price)} received in person for {trainingPackageName(selected.package)}.</p>
          <div className="flex flex-wrap gap-gutter-sm">
            <button autoFocus type="button" disabled={working} onClick={() => setSelected(undefined)} className="rounded border border-outline-variant px-gutter-md py-gutter-sm">Cancel</button>
            <button type="button" disabled={working} onClick={() => void respond(selected.id,'pay')}
              className="rounded bg-primary px-gutter-md py-gutter-sm text-on-primary">Confirm training payment</button>
          </div>
        </div>}
        {error && <p role="alert" className="text-error">{error}</p>}
        {mode === 'coach' && <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <label className="min-w-0"><span className="sr-only">Search assigned clients</span><input type="search" value={clientSearch} onChange={(e)=>setClientSearch(e.target.value)} placeholder="Search assigned clients…" className="max-w-full rounded border-outline-variant bg-surface" /></label>
          <div role="group" aria-label="Client package filter" className="flex gap-gutter-xs">
            {['all','promo12','single'].map((value)=><button key={value} type="button" aria-pressed={clientFilter===value} onClick={()=>setClientFilter(value)}
              className={`rounded px-gutter-sm py-gutter-xs text-label-sm ${clientFilter===value?'bg-primary text-on-primary':'bg-surface-container-high text-on-surface-variant'}`}>{value==='all'?'All Clients':value==='promo12'?'Promo 12':'Single Session'}</button>)}
          </div>
        </div>}
        {!rows ? !error && <PortalSkeleton label="Loading training bookings…" /> : !rows.length ? <p>No training bookings yet.</p>
          : <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Training bookings table">
            <table className="w-full text-left text-body-sm">
              <thead className="text-label-sm uppercase tracking-wider text-on-surface-variant"><tr>
                <th className="py-gutter-md pr-gutter-md">{mode==='customer'?'Coach':'Member'}</th><th className="pr-gutter-md">Package</th>
                <th className="pr-gutter-md">{mode==='coach'?'Sessions left':'Hold until'}</th>{mode==='coach' && <th className="pr-gutter-md">Next Session</th>}<th className="pr-gutter-md">Status</th><th>Action</th>
              </tr></thead>
              <tbody>{orderedRows?.filter((row)=>(mode!=='coach'||row.approved_at)&&(clientFilter==='all'||row.package===clientFilter)
                && `${row.users?.full_name ?? ''} ${clientNames[row.id] ?? ''}`.toLowerCase().includes(clientSearch.toLowerCase())).map((row)=>{
                const status=trainingStatus(row,now);
                const nextSession = [...row.trainer_bookings].filter(slot=>slot.status==='confirmed' && Date.parse(`${slot.booking_date}T${slot.end_time}+08:00`)>now).sort((a,b)=>(a.booking_date+a.start_time).localeCompare(b.booking_date+b.start_time))[0];
                const used=row.trainer_bookings.filter(({status})=>status==='completed'||status==='missed').length;
                return <tr key={row.id} className="border-t border-outline-variant align-top">
                  <td className="py-gutter-md pr-gutter-md font-label">{mode==='customer'?row.coaches?.full_name:mode==='coach'?clientNames[row.id]??'Assigned client':row.users?.full_name??'Customer'}</td>
                  <td className="py-gutter-md pr-gutter-md">{trainingPackageName(row.package)}<p className="text-on-surface-variant">{formatPeso(row.price)}</p></td>
                  <td className="py-gutter-md pr-gutter-md font-mono">{mode==='coach'?`${row.trainer_bookings.length-used} / ${row.trainer_bookings.length}`:['Pending coach','Pending payment'].includes(status)?manilaDateTime.format(new Date(row.hold_until)):'—'}</td>
                  {mode==='coach' && <td className="pr-gutter-md font-mono text-body-sm text-on-surface-variant">{nextSession ? manilaDateTime.format(new Date(`${nextSession.booking_date}T${nextSession.start_time}+08:00`)) : '—'}</td>}
                  <td className="py-gutter-md pr-gutter-md"><StatusPill label={status} tone={status==='Confirmed'?'primary':'warning'} /></td>
                  <td className="py-gutter-md">
                    <div className="flex flex-wrap gap-gutter-sm">
                      {mode==='admin'&&status==='Pending payment'&&<button type="button" disabled={working} onClick={()=>setSelected(row)} className="rounded bg-primary px-gutter-sm py-gutter-xs text-on-primary">Review training payment</button>}
                      {mode==='coach'&&['Pending coach','Pending payment'].includes(status)&&<>
                        {status==='Pending coach'&&<button type="button" disabled={working} onClick={()=>void respond(row.id,'accept')} className="rounded bg-primary px-gutter-sm py-gutter-xs text-on-primary">Accept sessions</button>}
                        <button type="button" disabled={working} onClick={()=>void respond(row.id,'decline')} className="rounded border border-outline-variant px-gutter-sm py-gutter-xs">Decline request</button>
                      </>}
                      <button type="button" aria-expanded={expanded===row.id} onClick={()=>setExpanded(expanded===row.id?undefined:row.id)} className="text-primary underline">Details</button>
                    </div>
                    {expanded===row.id&&<div className="mt-gutter-sm min-w-48 rounded border border-outline-variant bg-surface p-gutter-sm">
                      <p className="break-all font-mono text-label-sm">{row.id}</p>
                      <ul>{[...row.trainer_bookings].sort((a,b)=>(a.booking_date+a.start_time).localeCompare(b.booking_date+b.start_time)).map((slot)=><li key={slot.id} className="border-t border-outline-variant py-gutter-xs">
                        {manilaDateTime.format(new Date(`${slot.booking_date}T${slot.start_time}+08:00`))}
                        {['completed','missed'].includes(slot.status)&&<span> · {slot.status}</span>}
                        {mode==='coach'&&slot.status==='confirmed'&&Date.parse(`${slot.booking_date}T${slot.end_time}+08:00`)<=now&&<div className="flex gap-gutter-sm">
                          <button disabled={working} onClick={()=>void recordAttendance(row.id,slot.id,true)} className="text-primary underline">Mark completed</button>
                          <button disabled={working} onClick={()=>void recordAttendance(row.id,slot.id,false)} className="text-error underline">Mark missed</button>
                        </div>}
                      </li>)}</ul>
                    </div>}
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div>}
      </section>
      {mode === 'coach' && <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <div className="flex flex-wrap justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm">Incoming Coaching Requests</h2>
          <p className="text-body-sm text-on-surface-variant">Accept or decline before the hold expires</p></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-body-sm">
          <thead><tr><th>Member</th><th>Package</th><th>Requested slot</th><th>Hold until</th><th>Decision</th></tr></thead>
          <tbody>{rows?.filter(row=>['Pending coach','Pending payment'].includes(trainingStatus(row,now))).map(row=><tr key={row.id} className="border-t border-outline-variant">
            <td>{clientNames[row.id]??'Assigned client'}</td><td>{trainingPackageName(row.package)}</td>
            <td>{row.trainer_bookings[0] ? manilaDateTime.format(new Date(row.trainer_bookings[0].booking_date+'T'+row.trainer_bookings[0].start_time+'+08:00')):'—'}</td>
            <td>{manilaDateTime.format(new Date(row.hold_until))}</td><td><div className="flex flex-wrap gap-gutter-xs">
              {trainingStatus(row,now)==='Pending coach'&&<button type="button" disabled={working} onClick={()=>void respond(row.id,'accept')} className="rounded bg-primary px-gutter-sm py-gutter-xs text-on-primary">Accept sessions</button>}
              <button type="button" disabled={working} onClick={()=>void respond(row.id,'decline')} className="rounded border border-outline-variant px-gutter-sm py-gutter-xs">Decline request</button>
            </div></td>
          </tr>)}</tbody>
        </table></div>
        {rows&&!rows.some(row=>['Pending coach','Pending payment'].includes(trainingStatus(row,now)))&&<p>No incoming requests.</p>}
      </section>}
    </>
  );
}
