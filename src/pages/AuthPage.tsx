import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AccountStatus, isAdmin } from '../components/AuthRoutes';
import { SignOutButton } from '../components/SignOutButton';
import { useAuth } from '../context/AuthContext';
import { BRAND } from '../data/mockData';
import { clearBookingReturn, readBookingReturn, rememberBooking } from '../lib/bookingReturn';
import { supabase } from '../lib/supabase';

export function AuthPage() {
  const { profile, loading, error: profileError } = useAuth();
  const { search, hash, state } = useLocation();
  const [returnTo] = useState(readBookingReturn);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(() =>
    new URLSearchParams(search).has('error') || new URLSearchParams(hash.slice(1)).has('error')
  );

  useEffect(() => {
    if (profile) clearBookingReturn();
  }, [profile]);

  async function signIn() {
    if (!supabase || pending) return;
    clearBookingReturn();
    if (typeof state?.booking === 'string') rememberBooking(state.booking);
    setPending(true);
    setFailed(false);
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: new URL('/login', window.location.origin).href },
      });
      if (!error && data.url) return;
    } catch {
      // Display the same retry message for provider and network errors.
    }
    clearBookingReturn();
    setPending(false);
    setFailed(true);
  }

  if (loading) return <AccountStatus message="Loading your account…" />;
  if (profile) {
    const destination = isAdmin(profile.role) ? '/admin'
      : profile.role === 'member' || profile.role === 'customer' ? returnTo ?? '/member/pass' : '/account';
    return <Navigate to={destination} replace />;
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col justify-center gap-gutter-lg px-gutter-lg py-gutter-xl">
      <Link to="/" className="self-start font-display text-headline-sm uppercase italic text-primary hover:underline">
        {BRAND.name}
      </Link>
      <section className="rounded-md border border-outline-variant bg-surface-container p-gutter-lg sm:p-gutter-xl">
        <h1 className="font-display text-headline-lg-mobile uppercase">Sign in</h1>
        {profileError ? (
          <div className="mt-gutter-md">
            <p role="alert">{profileError}</p>
            <SignOutButton />
          </div>
        ) : supabase ? (
          <div className="mt-gutter-lg flex flex-col gap-gutter-md">
            <p>Use your Google account to sign in or create a Homies account.</p>
            <button type="button" disabled={pending} onClick={() => void signIn()}
              className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60">
              {pending ? 'Opening Google…' : 'Continue with Google'}
            </button>
            {failed && <p role="alert" className="text-error">Google sign-in couldn’t finish. Please try again.</p>}
          </div>
        ) : <p className="mt-gutter-md" role="status">Account access is currently unavailable.</p>}
      </section>
    </main>
  );
}

export function AccountPage() {
  const { profile } = useAuth();
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-gutter-md px-gutter-lg">
      <Link to="/" className="self-start font-display text-headline-sm uppercase italic text-primary">{BRAND.name}</Link>
      <h1 className="font-display text-headline-lg-mobile uppercase">Your account</h1>
      <p className="break-words">{profile?.full_name}</p>
      {(profile?.role === 'member' || profile?.role === 'customer') && (
        <Link to="/book" className="self-start text-primary underline">Book a gym pass</Link>
      )}
      <SignOutButton />
    </main>
  );
}
