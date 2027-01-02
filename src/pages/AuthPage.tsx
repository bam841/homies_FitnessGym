import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AccountStatus, isAdmin } from '../components/AuthRoutes';
import { SignOutButton } from '../components/SignOutButton';
import { TrainingRequests } from '../components/TrainingRequests';
import { useAuth } from '../context/AuthContext';
import { IMAGES } from '../data/mockData';
import { MaterialIcon } from '../components/MaterialIcon';
import { PortalHeader } from '../components/PortalHeader';
import { bookingReturnPath, clearBookingReturn, readBookingReturn, rememberBooking } from '../lib/bookingReturn';
import { supabase } from '../lib/supabase';

export function AuthPage({ register = false }: { register?: boolean }) {
  const { profile, loading, error: profileError } = useAuth();
  const { search, hash } = useLocation();
  const query = new URLSearchParams(search);
  const [savedBooking] = useState(readBookingReturn);
  const returnTo = bookingReturnPath(query.get('next')) ?? (register ? null : savedBooking);
  const alternateSearch = returnTo ? new URLSearchParams({ next: returnTo }).toString() : '';
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(() =>
    new URLSearchParams(search).has('error') || new URLSearchParams(hash.slice(1)).has('error')
  );

  useEffect(() => {
    if (profile) clearBookingReturn();
  }, [profile]);

  async function signIn() {
    if (!supabase || pending) return;
    if (returnTo) rememberBooking(returnTo);
    else clearBookingReturn();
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
    <>
      <PortalHeader>
        <Link to="/" className="hover:text-primary">Back to Home</Link>
      </PortalHeader>
      <main id="portal-content" tabIndex={-1} className="portal-ui trainer-portal mx-auto grid max-w-6xl items-stretch gap-gutter-lg px-gutter-lg py-gutter-xl lg:grid-cols-[5fr_7fr] lg:py-section-md">
        <div className="relative isolate flex min-h-64 flex-col justify-end overflow-hidden rounded-md border border-outline-variant p-gutter-lg sm:p-gutter-xl lg:min-h-[460px]">
          <img src={IMAGES.heroAthlete} alt="" className="absolute inset-0 -z-20 size-full object-cover object-right" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-surface via-surface/85 to-surface/20" />
          <p className="max-w-md font-display text-display-lg-mobile uppercase text-balance lg:text-headline-lg">
            Build Your Streak <span className="text-primary">From Day One</span>
          </p>
          <ul className="mt-gutter-md grid gap-gutter-xs text-body-sm">
            <li className="flex items-center gap-gutter-sm"><MaterialIcon name="payments" className="text-primary" /> Book a gym pass or trainer</li>
            <li className="flex items-center gap-gutter-sm"><MaterialIcon name="qr_code_2" className="text-primary" /> Eligible members can check in with a QR pass</li>
          </ul>
        </div>
        <section className="flex flex-col justify-center rounded-md border border-outline-variant bg-surface-container p-gutter-lg sm:p-gutter-xl">
          <h1 className="font-display text-headline-lg-mobile uppercase">{register ? 'Create account' : 'Sign in'}</h1>
          {profileError ? (
            <div className="mt-gutter-md">
              <p role="alert">{profileError}</p>
              <SignOutButton />
            </div>
          ) : supabase ? (
            <div className="mt-gutter-lg flex flex-col gap-gutter-md">
              <p>{register
                ? returnTo ? 'Create your Homies account with Google to continue booking.' : 'Create your Homies account with Google.'
                : 'Use your Google account to sign in to Homies.'}</p>
              <button type="button" disabled={pending} onClick={() => void signIn()}
                className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-on-primary hover:bg-on-primary-container focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-60">
                {pending ? 'Opening Google…' : 'Continue with Google'}
              </button>
              {failed && <p role="alert" className="text-error">Google sign-in couldn’t finish. Please try again.</p>}
              <p className="text-body-sm text-on-surface-variant">
                {register ? 'Already have an account? ' : 'New to Homies? '}
                <Link
                  to={{ pathname: register ? '/login' : '/register', search: alternateSearch }}
                  className="rounded text-primary underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {register ? 'Sign in' : 'Create account'}
                </Link>
              </p>
            </div>
          ) : <p className="mt-gutter-md" role="status">Account access is currently unavailable.</p>}
        </section>
      </main>
    </>
  );
}

export function AccountPage() {
  const { profile } = useAuth();
  const coach = profile?.role === 'coach';
  return (
    <>
      <PortalHeader label={coach ? 'Coach Portal' : undefined}>
        <SignOutButton />
      </PortalHeader>
      <main id="portal-content" tabIndex={-1} className="portal-ui trainer-portal mx-auto grid max-w-7xl gap-gutter-lg px-gutter-lg py-gutter-xl">
        <section className="grid gap-gutter-xs">
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg">{coach ? `Coach ${profile?.full_name?.replace(/^Coach\s+/i, '').split(' ')[0] ?? ''}’s Client Hub` : 'Your Account'}</h1>
          {!coach && <p className="break-words text-on-surface-variant">{profile?.full_name}</p>}
          {coach && <p className="text-on-surface-variant">View all assigned clients, track remaining PT sessions, and accept incoming coaching requests.</p>}
          {(profile?.role === 'member' || profile?.role === 'customer') && (
            <Link to="/book" className="w-fit text-primary underline">Book a gym pass</Link>
          )}
        </section>
        {coach && <TrainingRequests mode="coach" />}
      </main>
    </>
  );
}
