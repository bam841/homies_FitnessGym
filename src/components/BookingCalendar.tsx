import { useEffect, useState, type ReactNode } from 'react';
import { manilaDate } from '../lib/trainingBooking';
import { supabase } from '../lib/supabase';
import { MaterialIcon } from './MaterialIcon';

const monthLabel = new Intl.DateTimeFormat('en-PH', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('en-PH', { timeZone: 'UTC', dateStyle: 'full' });
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function BookingCalendar({ id, day, onChange, disabled, coachId, managed = false, revision = 0, previewAvailability, children }: {
  id: string;
  day: string;
  onChange: (day: string) => void;
  disabled?: boolean;
  coachId?: string;
  managed?: boolean;
  revision?: number;
  previewAvailability?: (month: string) => Record<string, number>;
  children?: ReactNode;
}) {
  const [popover, setPopover] = useState(managed);
  const [availabilityError, setAvailabilityError] = useState('');
  const today = manilaDate.format(new Date());
  const [visibleMonth, setVisibleMonth] = useState<string>();
  const month = visibleMonth ?? (day >= today && /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : today).slice(0, 7);
  const first = new Date(`${month}-01T00:00:00Z`);
  const year = first.getUTCFullYear();
  const monthIndex = first.getUTCMonth();
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const monthName = monthLabel.format(first);

  const [availability, setAvailability] = useState<{ key: string; days: Record<string, number> }>();
  const availabilityKey = `${coachId}/${month}/${revision}`;
  const openDays = previewAvailability?.(month) ?? (availability?.key === availabilityKey ? availability.days : undefined);

  useEffect(() => {
    if (previewAvailability || !supabase || (!coachId && !managed)) return;
    const client = supabase;
    const controller = new AbortController();
    const refresh = () => {
      const args = { p_month: `${month}-01` };
      const request = managed ? client.rpc('my_coach_blocked_days', args)
        : client.rpc('coach_open_days', { ...args, p_coach: coachId });
      void request.abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setAvailabilityError(error ? 'Availability could not be loaded. Please try again shortly.' : '');
        if (!error) {
          const dates = data as { day: string; open_slots?: number }[];
          setAvailability({ key: availabilityKey, days: Object.fromEntries(dates.map(({ day, open_slots }) => [day, open_slots ?? 0])) });
        }
      });
    };
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [coachId, managed, month, availabilityKey, previewAvailability]);

  function moveMonth(offset: number) {
    setPopover(false);
    setVisibleMonth(new Date(Date.UTC(year, monthIndex + offset, 1)).toISOString().slice(0, 7));
  }

  return (
    <div className="booking-calendar relative grid min-w-0 gap-gutter-sm" onKeyDown={(event) => { if (event.key === 'Escape') setPopover(false); }}>
      {availabilityError && <p role="alert">{availabilityError}</p>}
      <div className="calendar-month-nav flex items-center justify-between border-b border-outline-variant px-gutter-xs">
        <button type="button" aria-label="Previous month" disabled={disabled || month <= today.slice(0, 7)}
          onClick={() => moveMonth(-1)} className="grid size-10 place-items-center rounded hover:text-primary disabled:opacity-40">
          <MaterialIcon name="chevron_left" />
        </button>
        <div className="flex flex-wrap items-center justify-center gap-gutter-sm"><strong aria-live="polite" className="font-headline">{monthName}</strong>      <div className="calendar-date-input flex items-center gap-gutter-xs">
        <label htmlFor={id} className="sr-only">Date (Manila time)</label>
        <input id={id} type="date" min={today} max="9999-12-31" value={day} disabled={disabled}
          onChange={(event) => {
            setVisibleMonth(undefined);
            onChange(event.target.value);
          }}
          className="max-w-full rounded border-outline-variant bg-surface px-gutter-sm py-gutter-xs focus:border-primary focus:ring-primary" />
      </div>
</div>
        <button type="button" aria-label="Next month" disabled={disabled || month >= '9999-12'}
          onClick={() => moveMonth(1)} className="grid size-10 place-items-center rounded hover:text-primary disabled:opacity-40">
          <MaterialIcon name="chevron_right" />
        </button>
      </div>
      <div role="group" aria-label={monthName} className="grid grid-cols-7 gap-gutter-xs text-center">
        {weekdays.map((weekday) => <span key={weekday} className="text-label-sm text-on-surface-variant">{weekday}</span>)}
        {Array.from({ length: first.getUTCDay() }, (_, index) => {
          const date = new Date(Date.UTC(year, monthIndex, 1 - first.getUTCDay() + index));
          return <span key={`empty-${index}`} aria-hidden="true" className="min-h-[58px] rounded border border-outline-variant bg-surface p-1 text-left text-label-sm text-on-surface-variant opacity-50 sm:p-2">{date.toLocaleDateString('en-PH',{month:'short',day:'numeric',timeZone:'UTC'})}<span className="mt-1 block">—</span></span>;
        })}
        {Array.from({ length: days }, (_, index) => {
          const date = `${month}-${String(index + 1).padStart(2, '0')}`;
          const unavailable = openDays?.[date] === 0;
          const label = dayLabel.format(new Date(`${date}T00:00:00Z`));
          return (
            <button key={date} type="button" aria-label={unavailable ? `${label}, ${managed ? 'blocked' : 'no open sessions'}` : label}
              aria-pressed={date === day} aria-current={date === today ? 'date' : undefined}
              disabled={disabled || date < today || (unavailable && !managed)}
              onClick={() => { onChange(date); setPopover(true); }}
              className={`min-h-[58px] rounded border p-1 text-left font-label text-label-sm sm:p-2 disabled:opacity-40 ${date === day
                ? 'border-2 border-primary bg-surface text-on-surface'
                : unavailable ? 'border-error bg-surface text-error hover:border-primary' : openDays?.[date] !== undefined || managed ? 'border-primary/50 bg-surface hover:border-primary hover:text-primary' : 'border-outline-variant bg-surface hover:border-primary'}`}>
              <span className="flex items-center justify-between">{index + 1}<span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${unavailable ? 'bg-error' : openDays?.[date] !== undefined || managed ? 'bg-primary' : 'bg-outline'}`} /></span>
              <span className={`mt-1 block text-[10px] sm:text-label-sm ${unavailable ? 'text-error' : openDays?.[date] !== undefined || managed ? 'text-primary' : 'text-on-surface-variant'}`}>
                {openDays?.[date] !== undefined ? managed ? 'Blocked' : `${openDays[date]} open` : managed ? 'Available' : '—'}
              </span>
            </button>
          );
        })}
      </div>
      {children && popover && <aside aria-label="Session times" className="z-20 grid gap-gutter-sm rounded-md border-2 border-primary bg-surface-container-high p-gutter-md shadow-xl lg:absolute lg:right-4 lg:top-24 lg:w-80">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h3 className="font-headline">{dayLabel.format(new Date(day+'T12:00:00Z'))}</h3>
          <button type="button" aria-label="Close session times" className="rounded border border-outline-variant px-2 py-1" onClick={()=>setPopover(false)}>×</button>
        </div>
        {children}
      </aside>}
      {openDays && <p className="text-body-sm text-on-surface-variant">{managed ? 'Dates in red are blocked.' : 'Dimmed dates have no bookable sessions.'}</p>}
    </div>
  );
}
