import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useCoachSlots(coachId: string | undefined, day: string, revision = 0) {
  const [result, setResult] = useState<{ key: string; slots: string[] | null; error: string }>();
  const key = `${coachId ?? ''}/${day}/${revision}`;

  useEffect(() => {
    if (!supabase || !coachId || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return;
    const client = supabase;
    const controller = new AbortController();

    async function load() {
      const { data, error } = await client.rpc('available_coach_slots', { p_coach: coachId, p_day: day })
        .abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      setResult(error
        ? { key, slots: null, error: 'Availability could not be loaded. Try another date or refresh.' }
        : { key, slots: (data as { starts_at: string }[]).map((slot) => slot.starts_at), error: '' });
    }

    void load();
    const timer = window.setInterval(() => void load(), 30_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [coachId, day, key]);

  return result?.key === key ? result : { slots: null, error: '' };
}
