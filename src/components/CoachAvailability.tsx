import { PortalSkeleton } from './PortalSkeleton';
import { useEffect, useState } from 'react';
import { BookingCalendar } from './BookingCalendar';
import { OwnerPanel } from './OwnerPanel';
import { useCoachSlots } from '../hooks/useCoachSlots';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaTime } from '../lib/trainingBooking';

export function CoachAvailability() {
  const [coaches, setCoaches] = useState<{id:string;full_name:string}[]>();
  const [coachId, setCoachId] = useState('');
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [error, setError] = useState('');
  const coach = coaches?.find(({id}) => id === coachId) ?? coaches?.[0];
  const {slots,error:slotError} = useCoachSlots(coach?.id,day);
  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('coaches').select('id,full_name').order('full_name').abortSignal(controller.signal).then(({data,error}) => {
      if(controller.signal.aborted) return;
      if(error) setError('Coach availability could not be loaded.');
      else setCoaches(data ?? []);
    });
    return () => controller.abort();
  },[]);
  return <OwnerPanel title="Coach Availability">
    <div className="flex flex-wrap justify-between gap-gutter-sm">
      <p className="text-body-sm text-on-surface-variant">Select a date to inspect open two-hour sessions.</p>
      <label className="min-w-0"><span className="sr-only">Select coach</span><select value={coach?.id ?? ''} onChange={(e)=>setCoachId(e.target.value)} className="max-w-full rounded border-outline-variant bg-surface text-body-sm">
        {coaches?.map((item)=><option key={item.id} value={item.id}>{item.full_name}</option>)}
      </select></label>
    </div>
    {error ? <p role="alert">{error}</p> : !coaches ? <PortalSkeleton label="Loading coaches…" /> : coach ? <div className="relative">
      <BookingCalendar id="availability-date" coachId={coach.id} day={day} onChange={setDay}>
      <div className="grid gap-gutter-sm">
        <p className="text-body-sm text-primary">{coach.full_name}</p>
        {slotError ? <p role="alert">{slotError}</p> : !slots ? <PortalSkeleton label="Loading times…" /> : slots.length ? slots.map((start)=><div key={start} className="flex justify-between rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs">
          <time dateTime={start}>{manilaTime.format(new Date(start))}</time><span className="text-primary">Available</span>
        </div>) : <p>No open sessions.</p>}
      </div>
      </BookingCalendar>
    </div> : <p>No coaches available.</p>}
  </OwnerPanel>;
}
