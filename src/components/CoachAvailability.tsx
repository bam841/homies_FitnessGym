import { useEffect, useState } from 'react';
import { BookingCalendar } from './BookingCalendar';
import { OwnerPanel } from './OwnerPanel';
import { useCoachSlots } from '../hooks/useCoachSlots';
import { supabase } from '../lib/supabase';
import { manilaDate, manilaDateTime, manilaTime } from '../lib/trainingBooking';

export function CoachAvailability() {
  const [coaches, setCoaches] = useState<{id:string;full_name:string}[]>();
  const [coachId, setCoachId] = useState('');
  const [day, setDay] = useState(() => manilaDate.format(new Date()));
  const [open, setOpen] = useState(false);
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
    {error ? <p role="alert">{error}</p> : !coaches ? <p role="status">Loading coaches…</p> : coach ? <div className="relative">
      <BookingCalendar id="availability-date" coachId={coach.id} day={day} onChange={(date)=>{setDay(date);setOpen(true);}} />
      {open && <aside aria-label="Date availability" className="relative z-10 mt-gutter-md grid gap-gutter-sm rounded-md border-2 border-primary bg-surface-container-high p-gutter-md shadow-xl lg:absolute lg:right-4 lg:top-16 lg:mt-0 lg:w-80">
        <div className="flex justify-between gap-gutter-sm"><h3 className="font-headline">{manilaDateTime.format(new Date(day+'T12:00:00+08:00'))}</h3>
          <button type="button" aria-label="Close time slots" onClick={()=>setOpen(false)}>×</button></div>
        <p className="text-body-sm text-primary">{coach.full_name}</p>
        {slotError ? <p role="alert">{slotError}</p> : !slots ? <p role="status">Loading times…</p> : slots.length ? slots.map((start)=><div key={start} className="flex justify-between rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs">
          <time dateTime={start}>{manilaTime.format(new Date(start))}</time><span className="text-primary">Available</span>
        </div>) : <p>No open sessions.</p>}
      </aside>}
    </div> : <p>No coaches available.</p>}
  </OwnerPanel>;
}
