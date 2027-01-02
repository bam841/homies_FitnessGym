import { useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { stitchSettingsDefaults } from '../data/stitchSettings';

export function SettingsPage() {
  const [values, setValues] = useState(stitchSettingsDefaults);
  const [saved, setSaved] = useState(false);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return <DashboardLayout searchPlaceholder="Search club preferences or thresholds…">
    <PanelHeader title="Club Settings" subtitle="Configure currency, operating hours, and low-stock alert thresholds." />
    <form onSubmit={save} aria-label="Club preferences" className="grid gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <div className="grid gap-gutter-lg sm:grid-cols-2">
        {([
          ['gymName', 'Gymnasium Name'],
          ['currency', 'Default Currency'],
          ['operatingHours', 'Operating Hours'],
          ['lowStockThreshold', 'Low-Stock Alert Threshold'],
        ] as const).map(([key, label]) => <label key={key} className="grid gap-gutter-xs font-label text-label-md text-on-surface-variant">
          {label}
          <input value={values[key]} onChange={event => { setValues(current => ({ ...current, [key]: event.target.value })); setSaved(false); }}
            className="rounded border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface" />
        </label>)}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-gutter-md border-t border-outline-variant pt-gutter-sm">
        {saved && <span role="status" className="text-body-sm text-primary">Preferences saved for this session.</span>}
        <button type="submit" className="rounded bg-primary px-gutter-lg py-gutter-sm font-label text-label-md text-on-primary">Save Preferences</button>
      </div>
    </form>
  </DashboardLayout>;
}
