import { PortalSkeleton } from '../components/PortalSkeleton';
import { useEffect, useState, type FormEvent } from 'react';
import { BookingCalendar } from '../components/BookingCalendar';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { TrainingRequests } from '../components/TrainingRequests';
import { WeeklyCoachSchedule } from '../components/WeeklyCoachSchedule';
import { useCoachSlots } from '../hooks/useCoachSlots';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaTime } from '../lib/trainingBooking';
import { MaterialIcon } from '../components/MaterialIcon';

interface Coach {
  id: string;
  full_name: string;
  specialty: string;
  is_available: boolean;
}

export function TrainerSchedulePage() {
  const [coaches, setCoaches] = useState<Coach[]>();
  const [coachId, setCoachId] = useState<string>();
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [assignment, setAssignment] = useState('');
  const visible = coaches?.filter((coach) =>
    `${coach.full_name} ${coach.specialty}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()));
  const selected = visible?.find(({ id }) => id === coachId) ?? visible?.[0];
  const { slots, error: slotError } = useCoachSlots(selected?.is_available ? selected.id : undefined, day);
  const calendarDays = Array.from({ length: 7 }, (_, offset) => {
    const date = new Date(`${manilaDate.format(new Date())}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  });

  function previewAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get('member') ?? '').trim();
    if (name) setAssignment(`${name} · ${String(fields.get('day'))} · ${String(fields.get('time'))} — calendar preview only`);
  }

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('coaches').select('id,full_name,specialty,is_available').order('full_name')
      .abortSignal(controller.signal).then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        if (failure) setError('Trainer roster couldn’t be loaded.');
        else setCoaches(data ?? []);
      });
    return () => controller.abort();
  }, []);

  return (
    <DashboardLayout searchPlaceholder="Search coaches, booked members, or time slots…" searchAriaLabel="Search trainers" searchValue={search} onSearchChange={setSearch}>
      <PanelHeader title="Trainers & Session Schedule" subtitle="Select a coach to inspect booked sessions and open slots across the rest of the calendar." />
      {error ? <p role="alert" className="text-error">{error}</p> : !visible
        ? <PortalSkeleton label="Loading trainers…" />
        : visible.length ? (
          <div role="group" aria-label="Choose a trainer" className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
            {visible.map((coach) => (
              <button key={coach.id} type="button" aria-pressed={selected?.id === coach.id}
                onClick={() => setCoachId(coach.id)}
                className={`grid gap-gutter-xs min-h-[126px] rounded-md border bg-surface-container p-gutter-lg text-left hover:border-primary ${selected?.id === coach.id ? 'border-2 border-primary' : 'border-outline-variant'}`}>
                <span className="font-headline text-headline-sm">{coach.full_name}</span>
                <span className="text-body-sm text-on-surface-variant">{coach.specialty}</span>
                <span className={`text-label-md ${selected?.id === coach.id ? 'text-primary' : 'text-on-surface-variant'}`}>{!coach.is_available ? 'Unavailable' : selected?.id === coach.id ? 'Viewing calendar schedule' : 'Click to view calendar'}</span>
              </button>
            ))}
          </div>
        ) : <p>No matching trainers.</p>}
      {selected && <form onSubmit={previewAssignment} className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
          <h2 className="font-headline text-headline-sm">Book Trainer Session</h2>
          {assignment && <p role="status" className="text-body-sm text-primary">{assignment}</p>}
        </div>
        <div className="grid items-end gap-gutter-md md:grid-cols-5">
          <label className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">Member Name<input name="member" type="text" required placeholder="e.g. Bianca Reyes" className="min-w-0 rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface" /></label>
          <label className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">Training Package<select name="package" className="min-w-0 rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface"><option value="single">Single Session</option><option value="promo12">Promo 12 Sessions</option></select></label>
          <label className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">Calendar Day<select name="day" value={day} onChange={event => setDay(event.target.value)} className="min-w-0 rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">{calendarDays.map(date => <option key={date} value={date}>{new Intl.DateTimeFormat('en-PH', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`))}</option>)}</select></label>
          <label className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">Time Slot<select name="time" className="min-w-0 rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-body-md text-on-surface">{(slots ?? []).map(start => <option key={start} value={start}>{manilaTime.format(new Date(start))}</option>)}</select></label>
          <button type="submit" disabled={!slots?.length} className="inline-flex min-h-10 items-center justify-center gap-gutter-xs rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary disabled:opacity-50"><MaterialIcon name="add_circle" />Assign to Calendar</button>
        </div>
      </form>}
      <TrainingRequests mode="admin" />
      {selected && (
        <section className="grid gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <h2 className="font-headline text-headline-sm">{selected.full_name} · Availability Calendar</h2>
          <p className="text-body-sm text-primary">{slots ? `${slots.length} open sessions on ${day}` : 'Select a day to inspect sessions.'}</p>
          <div className="grid items-start gap-gutter-lg ">
            <BookingCalendar id="trainer-schedule-day" coachId={selected.id} day={day} onChange={setDay}>
            <div className="grid gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-md">
              <h3 className="font-label">Open Two-hour Sessions</h3>
              {slotError ? <p role="alert" className="text-error">{slotError}</p>
                : !day ? <p>Select a date.</p>
                : !selected.is_available ? <p>This trainer is unavailable.</p>
                : !slots ? <PortalSkeleton label="Loading available times…" />
                : slots.length ? <ul className="flex flex-wrap gap-gutter-xs">{slots.map((start) => (
                  <li key={start} className="rounded border border-primary px-gutter-sm py-gutter-xs text-primary">
                    <time dateTime={start}>{manilaTime.format(new Date(start))}</time>
                  </li>
                ))}</ul> : <p>No open sessions on this date.</p>}
            </div>
            </BookingCalendar>
          </div>
        </section>
      )}
      {selected && <WeeklyCoachSchedule coachId={selected.id} day={day} name={selected.full_name} />}
    </DashboardLayout>
  );
}
