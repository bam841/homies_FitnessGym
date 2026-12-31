import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type GymRole = 'customer' | 'member' | 'coach' | 'staff' | 'admin';

interface Profile {
  id: string;
  full_name: string;
  role: GymRole;
}

interface AuthState {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [result, setResult] = useState<{ id: string; profile: Profile | null } | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    if (!supabase) {
      setSession(null);
      return;
    }
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) setResult(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId || !supabase) return;
    const controller = new AbortController();

    void supabase.rpc('get_my_gym_account')
      .abortSignal(controller.signal).maybeSingle<Profile>()
      .then(({ data, error }) => {
        if (!controller.signal.aborted) {
          setResult({ id: userId, profile: error ? null : data });
        }
      });
    return () => controller.abort();
  }, [userId]);

  const current = result?.id === userId ? result : null;
  return (
    <AuthContext.Provider value={{
      session: session ?? null,
      profile: current?.profile ?? null,
      loading: session === undefined || Boolean(userId && !current),
      error: current && !current.profile ? 'Your gym profile could not be loaded.' : null,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error('useAuth requires AuthProvider');
  return state;
}
