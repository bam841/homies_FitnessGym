import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { SignOutButton } from './SignOutButton';
import { type GymRole, useAuth } from '../context/AuthContext';

export function isAdmin(role: GymRole) {
  return role === 'admin';
}

export function AccountStatus({ message, canSignOut = false }: { message: string; canSignOut?: boolean }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-gutter-md px-gutter-lg">
      <p role="status">{message}</p>
      {canSignOut && <SignOutButton />}
      <Link className="text-primary underline" to="/">Back to Homies</Link>
    </main>
  );
}

export function ProtectedRoute({ area = 'account' }: { area?: 'account' | 'member' | 'admin' | 'check-in' }) {
  const { pathname, search } = useLocation();
  const { session, profile, loading, error } = useAuth();
  if (loading) return <AccountStatus message="Loading your account…" />;
  if (error) return <AccountStatus message={error} canSignOut />;
  if (!session || !profile) {
    const booking = pathname === '/book' || pathname === '/booking';
    return (
      <Navigate to={booking
        ? { pathname: '/register', search: new URLSearchParams({ next: pathname + search }).toString() }
        : '/login'} replace />
    );
  }
  if ((area === 'admin' || (area === 'check-in' && profile.role !== 'staff')) && !isAdmin(profile.role)) {
    return <Navigate to={(profile.role === 'member' || profile.role === 'customer') ? '/member/pass' : '/account'} replace />;
  }
  if (area === 'member' && profile.role !== 'member' && profile.role !== 'customer') {
    return <Navigate to={isAdmin(profile.role) ? '/admin' : '/account'} replace />;
  }
  return <Outlet />;
}
