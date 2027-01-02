import { PortalSkeleton } from './PortalSkeleton';
import { useEffect, useState } from 'react';
import { OwnerPanel } from './OwnerPanel';
import { supabase } from '../lib/supabase';

interface Session {
  id:string;
  booking_date:string;
  start_time:string;
  status:string;
  customer:{full_name:string}|null;
  training_requests:{hold_until:string;approved_at:string|null;rejected_at:string|null}|null;
}
const heading = new Intl.DateTimeFormat('en-PH',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
export function WeeklyCoachSchedule({coachId,day,name}:{coachId:string;day:string;name:string}) {
  const [result,setResult]=useState<{key:string;rows:Session[];error?:string}>();
  const anchor=new Date(day+'T12:00:00Z');
  anchor.setUTCDate(anchor.getUTCDate()-(anchor.getUTCDay()+6)%7);
  const dates=Array.from({length:7},(_,i)=>{const date=new Date(anchor);date.setUTCDate(date.getUTCDate()+i);return date.toISOString().slice(0,10)});
  const key=coachId+dates[0];
  useEffect(()=>{
    if(!supabase) return;
    const controller=new AbortController();
    void supabase.from('trainer_bookings')
      .select('id,booking_date,start_time,status,customer:users!trainer_bookings_member_id_fkey(full_name),training_requests(hold_until,approved_at,rejected_at)')
      .eq('trainer_id',coachId).gte('booking_date',dates[0]).lte('booking_date',dates[6])
      .abortSignal(controller.signal).then(({data,error})=>{
        if(!controller.signal.aborted)setResult({key,rows:(data??[]) as unknown as Session[],error:error?.message});
      });
    return ()=>controller.abort();
  },[coachId,key]);
  return <OwnerPanel title={name+' · Weekly Training Schedule'}>
    {result?.key!==key?<PortalSkeleton label="Loading weekly schedule…" />:result.error?<p role="alert">{result.error}</p>:<div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Weekly training schedule">
      <table className="w-full min-w-[720px] text-left text-body-sm">
        <thead className="text-label-sm uppercase text-on-surface-variant"><tr><th className="py-gutter-md">Time</th>{dates.map(date=><th key={date} className="px-gutter-xs">{heading.format(new Date(date+'T12:00:00Z'))}</th>)}</tr></thead>
        <tbody>{[6,8,10,12,14,16,18,20].map(hour=><tr key={hour} className="border-t border-outline-variant">
          <th className="min-w-[64px] whitespace-nowrap py-gutter-md pr-gutter-sm font-mono">{String(hour).padStart(2,'0')}:00</th>
          {dates.map(date=>{
            const session=result.rows.find(row=>row.booking_date===date&&Number(row.start_time.slice(0,2))===hour&&row.status!=='cancelled'
              &&(!row.training_requests||row.training_requests.approved_at||(!row.training_requests.rejected_at&&Date.parse(row.training_requests.hold_until)>Date.now())));
            return <td key={date} className="px-gutter-xs"><span className={`block rounded px-gutter-xs py-gutter-xs text-label-sm ${session?'bg-primary-container text-primary':'bg-surface-container-high text-on-surface-variant'}`}>{session?session.customer?.full_name??'Reserved':'No booking'}</span></td>;
          })}
        </tr>)}</tbody>
      </table>
    </div>}
  </OwnerPanel>;
}
