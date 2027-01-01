import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerPanel } from '../components/OwnerPanel';
import { PanelHeader } from '../components/PanelHeader';

export function SettingsPage() {
  return <DashboardLayout>
    <PanelHeader title="Club Settings" subtitle="Business hours, local time, and accepted payment method." />
    <OwnerPanel title="Gym Operations">
      <dl className="grid gap-gutter-md sm:grid-cols-2">
        <div><dt className="mb-gutter-xs font-label text-label-sm text-on-surface-variant">Operating Hours</dt><dd className="rounded border border-outline-variant bg-surface p-gutter-sm">06:00–22:00 daily</dd></div>
        <div><dt className="mb-gutter-xs font-label text-label-sm text-on-surface-variant">Time Zone</dt><dd className="rounded border border-outline-variant bg-surface p-gutter-sm">Asia/Manila</dd></div>
        <div><dt className="mb-gutter-xs font-label text-label-sm text-on-surface-variant">Payment</dt><dd className="rounded border border-outline-variant bg-surface p-gutter-sm">PHP cash in person</dd></div>
        <div><dt className="mb-gutter-xs font-label text-label-sm text-on-surface-variant">Currency</dt><dd className="rounded border border-outline-variant bg-surface p-gutter-sm">Philippine Peso (PHP)</dd></div>
      </dl>
    </OwnerPanel>
  </DashboardLayout>;
}
