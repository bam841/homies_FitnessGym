import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

export function useOwnerOperation() {
  const draft = useRef<{ signature: string; id: string }>();
  const active = useRef(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  async function submit(rpc: string, values: Record<string, string | number | null>, id?: string) {
    if (!supabase || active.current) return false;
    active.current = true;
    setWorking(true);
    setError('');
    const signature = JSON.stringify([rpc, values]);
    const requestId = id ?? (draft.current?.signature === signature ? draft.current.id : crypto.randomUUID());
    draft.current = { signature, id: requestId };
    try {
      const { error: failure } = await supabase.rpc(rpc, { ...values, p_id: requestId });
      if (failure) {
        setError(failure.message);
        return false;
      }
      draft.current = undefined;
      setRevision((previous) => previous + 1);
      return true;
    } catch {
      setError('The result could not be confirmed. Retry this operation.');
      return false;
    } finally {
      active.current = false;
      setWorking(false);
    }
  }

  return { working, error, revision, submit };
}
