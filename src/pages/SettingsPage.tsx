import { DashboardLayout } from '../components/DashboardLayout';
import { Link } from 'react-router-dom';
import { PanelHeader } from '../components/PanelHeader';

export function SettingsPage() {
  return <DashboardLayout>
    <PanelHeader title="Club Settings" subtitle="Business hours, local time, and accepted payment method." />
    <section aria-label="Gym Operations" className="grid gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <div className="grid gap-gutter-lg sm:grid-cols-2">
        {[['Gymnasium Name','Homies Fitness Gym'],['Default Currency','Philippine Peso (₱ PHP)'],['Operating Hours','6:00 AM – 10:00 PM Daily'],['Low-Stock Alert Threshold','Set individually for each product']].map(([label,value])=><label key={label} className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">{label}<input readOnly value={value} className="rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface" /></label>)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-sm"><p className="text-body-sm text-on-surface-variant">Asia/Manila · Cash payment in person</p><Link to="/admin/inventory" className="rounded bg-primary px-gutter-md py-gutter-sm text-label-md text-on-primary">Manage Stock Thresholds</Link></div>
    </section>
  </DashboardLayout>;
}
