import { useState } from 'react';
import { supabase } from '../lib/supabase';

export function SignOutButton() {
  const [status, setStatus] = useState<'idle' | 'pending' | 'error'>('idle');

  async function signOut() {
    if (!supabase) return;
    setStatus('pending');
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    setStatus(error ? 'error' : 'idle');
  }

  return (
    <div>
      <button type="button" onClick={() => void signOut()} disabled={status === 'pending'}
        className="rounded px-gutter-md py-gutter-sm font-label text-label-md text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary">
        {status === 'pending' ? 'Signing out…' : 'Sign out'}
      </button>
      {status === 'error' && <p role="alert">Sign-out failed. Please try again.</p>}
    </div>
  );
}
