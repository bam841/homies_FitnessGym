import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TRAINER_PACKAGES, type TrainerPackageKey } from '../data/mockData';
import { PRESET_BOOKING_COACHES, previewCoachOpenDays, previewCoachSlots } from '../data/trainingPreview';
import { formatPeso } from '../hooks/useMembershipBooking';
import { manilaDate, manilaDateTime, manilaTime } from '../lib/trainingBooking';
import { BookingCalendar } from './BookingCalendar';
import { TrainerBookingSelector } from './TrainerBookingSelector';

interface RequestPreview {
  coachName: string;
  packageName: string;
  starts: string[];
}

export function TrainingBookingPanel() {
  const [params] = useSearchParams();
  const requestedPackage = params.get('pt');
  const [pkg, setPkg] = useState<TrainerPackageKey>(requestedPackage === 'none' || requestedPackage === 'promo12' ? requestedPackage : 'single');
  const [coachSlug, setCoachSlug] = useState(params.get('trainer') ?? PRESET_BOOKING_COACHES[0]?.slug ?? '');
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<RequestPreview>();
  const coach = PRESET_BOOKING_COACHES.find((item) => item.slug === coachSlug && item.is_available)
    ?? PRESET_BOOKING_COACHES.find((item) => item.is_available);
  const packageOption = TRAINER_PACKAGES.find((item) => item.key === pkg);
  const slots = coach ? previewCoachSlots(day, coach.id) : [];
  const limit = pkg === 'promo12' ? 12 : 1;

  function changePackage(next: TrainerPackageKey) {
    setPkg(next);
    setSelected([]);
    setPreview(undefined);
  }

  function changeCoach(slug: string | null) {
    setCoachSlug(slug ?? '');
    setSelected([]);
    setPreview(undefined);
  }

  function changeDay(next: string) {
    setDay(next);
    if (pkg === 'single') setSelected([]);
    setPreview(undefined);
  }

  function selectSlot(start: string) {
    if (selected.includes(start)) setSelected(selected.filter((value) => value !== start));
    else if (limit === 1) setSelected([start]);
    else if (selected.length < limit) setSelected([...selected, start].sort());
    setPreview(undefined);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!coach || !packageOption || pkg === 'none' || selected.length !== limit) return;
    setPreview({ coachName: coach.full_name, packageName: packageOption.label, starts: [...selected] });
  }

  return (
    <form onSubmit={submit} className="grid gap-gutter-md">
      <TrainerBookingSelector
        trainerPackages={TRAINER_PACKAGES}
        schedulePreview
        trainerPackageKey={pkg}
        onSelectTrainerPackage={changePackage}
        trainers={PRESET_BOOKING_COACHES.map((item) => ({
          id: item.slug, name: item.full_name, role: item.specialty, available: item.is_available,
          initials: item.full_name.replace(/^Coach\s+/i, '').split(/\s+/).slice(0, 2).map((part) => part[0]).join(''),
        }))}
        selectedTrainerId={coach?.slug ?? null}
        onSelectTrainer={changeCoach}
      >
        {pkg !== 'none' && coach && packageOption && (
          <section className="grid gap-gutter-md border-t border-outline-variant pt-gutter-md">
            <div>
              <h3 className="font-headline text-headline-sm">2. {coach.full_name} — Sample Availability</h3>
              <p className="text-body-sm text-on-surface-variant">Choose a date and time to preview your training request. Times are sample data until booking is set up.</p>
            </div>
            <BookingCalendar id="training-day" coachId={coach.id} day={day} onChange={changeDay}
              previewAvailability={(month) => previewCoachOpenDays(month, coach.id)}>
              <div className="grid gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md">
                <h4 className="font-label">Choose two-hour sessions</h4>
                {slots.length ? <div role="group" aria-label="Available training times" className="grid gap-gutter-xs">
                  {slots.map((start) => {
                    const checked = selected.includes(start);
                    const overlaps = limit > 1 && selected.some((value) => Math.abs(Date.parse(value) - Date.parse(start)) < 7_200_000);
                    return <button key={start} type="button" aria-pressed={checked}
                      disabled={!checked && limit > 1 && (overlaps || selected.length >= limit)}
                      onClick={() => selectSlot(start)}
                      className={`flex justify-between rounded border border-outline-variant px-gutter-sm py-gutter-xs text-body-sm disabled:opacity-50 ${checked ? 'bg-primary text-on-primary' : 'text-primary'}`}>
                      {manilaTime.format(new Date(start))}
                    </button>;
                  })}
                </div> : <p role="status">No sample sessions on this date.</p>}
              </div>
            </BookingCalendar>
            <p role="status">{selected.length} of {limit} sessions selected · {formatPeso(packageOption.price)} preview price</p>
            {!!selected.length && <ul className="grid gap-gutter-xs">
              {selected.map((start) => <li key={start} className="flex flex-wrap items-center gap-gutter-sm">
                {manilaDateTime.format(new Date(start))}
                <button type="button" onClick={() => selectSlot(start)}
                  aria-label={`Remove session ${manilaDateTime.format(new Date(start))}`} className="text-primary underline">Remove</button>
              </li>)}
            </ul>}
            <button disabled={selected.length !== limit} className="justify-self-start rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary disabled:opacity-60">
              Preview trainer request
            </button>
          </section>
        )}
      </TrainerBookingSelector>
      {preview && <section aria-label="Training booking preview" className="grid gap-gutter-xs rounded-md border border-primary bg-surface-container p-gutter-lg">
        <p role="status">{preview.packageName} with {preview.coachName}</p>
        <ul>{preview.starts.map((start) => <li key={start}>{manilaDateTime.format(new Date(start))}</li>)}</ul>
        <p className="text-body-sm text-on-surface-variant">Preview only. No training request has been saved.</p>
      </section>}
    </form>
  );
}
