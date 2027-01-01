import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/AuthRoutes';
import { AccountPage, AuthPage } from './pages/AuthPage';
import { BookingsProvider } from './context/BookingsContext';
import { LandingPage } from './pages/LandingPage';
import { PublicBookingPage } from './pages/PublicBookingPage';
import { TrainerSchedulePage } from './pages/TrainerSchedulePage';
import { TrainerProfilePage } from './pages/TrainerProfilePage';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { InventoryPage } from './pages/InventoryPage';
import { ProfitRevenuePage } from './pages/ProfitRevenuePage';
import { EquipmentPage } from './pages/EquipmentPage';
import { MembersPage } from './pages/MembersPage';
import { BookingPage } from './pages/BookingPage';
import { SettingsPage } from './pages/SettingsPage';

const MemberPassPage = lazy(() => import('./pages/MemberPassPage').then(({ MemberPassPage }) => ({ default: MemberPassPage })));
const CheckInPage = lazy(() => import('./pages/CheckInPage').then(({ CheckInPage }) => ({ default: CheckInPage })));

export interface AppProps {
  readonly className?: string;
}

export const App: React.FC<AppProps> = ({ className = '' }) => {
  return (
    <AuthProvider>
      <BookingsProvider>
        <div className={className}>
          <Suspense fallback={<p role="status" className="p-gutter-lg">Loading page…</p>}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/trainers/:trainerId" element={<TrainerProfilePage />} />
              <Route path="/login" element={<AuthPage key="sign-in" />} />
              <Route path="/register" element={<AuthPage key="create-account" register />} />
              <Route element={<ProtectedRoute />}>
                <Route path="/account" element={<AccountPage />} />
              </Route>
              <Route element={<ProtectedRoute area="member" />}>
                <Route path="/book" element={<PublicBookingPage />} />
                <Route path="/booking" element={<PublicBookingPage />} />
                <Route path="/member/pass" element={<MemberPassPage />} />
              </Route>
              <Route element={<ProtectedRoute area="admin" />}>
                <Route path="/admin/check-ins" element={<CheckInPage />} />
                <Route path="/admin" element={<DashboardOverviewPage />} />
                <Route path="/admin/inventory" element={<InventoryPage />} />
                <Route path="/admin/finance" element={<ProfitRevenuePage />} />
                <Route path="/admin/equipment" element={<EquipmentPage />} />
                <Route path="/admin/members" element={<MembersPage />} />
                <Route path="/admin/bookings" element={<BookingPage />} />
                <Route path="/admin/trainers" element={<TrainerSchedulePage />} />
                <Route path="/admin/settings" element={<SettingsPage />} />
                <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
                <Route path="/dashboard/inventory" element={<Navigate to="/admin/inventory" replace />} />
                <Route path="/dashboard/profit" element={<Navigate to="/admin/finance" replace />} />
                <Route path="/dashboard/equipment" element={<Navigate to="/admin/equipment" replace />} />
                <Route path="/dashboard/members" element={<Navigate to="/admin/members" replace />} />
                <Route path="/dashboard/booking" element={<Navigate to="/admin/bookings" replace />} />
                <Route path="/dashboard/settings" element={<Navigate to="/admin/settings" replace />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </BookingsProvider>
    </AuthProvider>
  );
};

export default App;
