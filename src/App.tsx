import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { BookingsProvider } from './context/BookingsContext';
import { LandingPage } from './pages/LandingPage';
import { PublicBookingPage } from './pages/PublicBookingPage';
import { TrainerProfilePage } from './pages/TrainerProfilePage';
import { DashboardOverviewPage } from './pages/DashboardOverviewPage';
import { InventoryPage } from './pages/InventoryPage';
import { ProfitRevenuePage } from './pages/ProfitRevenuePage';
import { EquipmentPage } from './pages/EquipmentPage';
import { MembersPage } from './pages/MembersPage';
import { BookingPage } from './pages/BookingPage';
import { SettingsPage } from './pages/SettingsPage';

export interface AppProps {
  readonly className?: string;
}

export const App: React.FC<AppProps> = ({ className = '' }) => {
  return (
    <BookingsProvider>
      <div className={className}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/booking" element={<PublicBookingPage />} />
          <Route path="/trainers/:trainerId" element={<TrainerProfilePage />} />
          <Route path="/dashboard" element={<DashboardOverviewPage />} />
          <Route path="/dashboard/inventory" element={<InventoryPage />} />
          <Route path="/dashboard/profit" element={<ProfitRevenuePage />} />
          <Route path="/dashboard/equipment" element={<EquipmentPage />} />
          <Route path="/dashboard/members" element={<MembersPage />} />
          <Route path="/dashboard/booking" element={<BookingPage />} />
          <Route path="/dashboard/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BookingsProvider>
  );
};

export default App;
