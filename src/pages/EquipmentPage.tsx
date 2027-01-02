import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { EQUIPMENT_PREVIEW, type EquipmentPreviewItem } from '../data/equipmentPreview';

export function EquipmentPage() {
  const [items, setItems] = useState<EquipmentPreviewItem[]>(() => EQUIPMENT_PREVIEW.map(item => ({ ...item })));
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const visible = items.filter(item => `${item.name} ${item.zone} ${item.note} ${item.maintenanceNote}`.toLowerCase().includes(query.trim().toLowerCase()));
  const totalUnits = items.reduce((total, item) => total + item.units, 0);
  const activeUnits = items.reduce((total, item) => total + (item.status === 'operational' ? item.units : 0), 0);
  const uptime = totalUnits ? Math.round(activeUnits / totalUnits * 100) : 100;

  function updateStatus(item: EquipmentPreviewItem, nextStatus: EquipmentPreviewItem['status'], notice?: string) {
    setItems(current => current.map(row => row.id === item.id ? { ...row, status: nextStatus, note: nextStatus === 'maintenance' && notice ? notice : row.note } : row));
    setEditingId(null);
    setMessage(nextStatus === 'maintenance' ? `${item.name} set to Maintenance.` : `${item.name} marked Active.`);
  }

  return <DashboardLayout searchPlaceholder="Search machines, zones, or maintenance logs..." searchAriaLabel="Search equipment" searchValue={query} onSearchChange={setQuery}>
    <PanelHeader title="Equipment & Floor Status" subtitle={`${activeUnits} of ${totalUnits} commercial machines active (${items.filter(item => item.status === 'maintenance').length} in maintenance · ${uptime}% uptime across strength and cardio zones).`} />
    {message && <p role="status">{message}</p>}
    {visible.length ? <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
      {visible.map(item => <section key={item.id} className={`flex h-full min-h-[170px] flex-col justify-between gap-gutter-md rounded-md border bg-surface-container p-gutter-lg ${item.status === 'maintenance' ? 'border-error' : 'border-outline-variant'}`}>
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm text-on-surface">{item.name}</h2><StatusPill label={item.status === 'operational' ? `${item.units} / ${item.units} Active` : 'Maintenance'} tone={item.status === 'operational' ? 'primary' : 'error'} /></div>
          <p className="break-words text-body-sm text-on-surface-variant">{item.status === 'maintenance' ? item.maintenanceNote : item.note}</p>
        </div>
        <div className="flex justify-end border-t border-outline-variant pt-gutter-sm">
          {item.status === 'maintenance' ? <button type="button" className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary" onClick={() => updateStatus(item, 'operational')}>Set Active</button>
            : <button type="button" className="rounded border border-outline-variant px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant hover:border-error hover:text-error" onClick={() => setEditingId(editingId === item.id ? null : item.id)}>Set Maintenance</button>}
        </div>
        {editingId === item.id && <form className="grid gap-gutter-sm border-t border-outline-variant pt-gutter-sm" onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); updateStatus(item, 'maintenance', String(data.get('notice') || '').trim() || item.maintenanceNote); }}>
          <label className="grid gap-gutter-xs text-body-sm">Maintenance notice
            <textarea name="notice" className="w-full rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm text-on-surface" defaultValue={item.maintenanceNote} required />
          </label>
          <div className="flex gap-gutter-sm"><button className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary">Save status</button><button type="button" className="rounded border border-outline px-gutter-md py-gutter-sm" onClick={() => setEditingId(null)}>Cancel</button></div>
        </form>}
      </section>)}
    </div> : <p role="status">No equipment matches your search.</p>}
  </DashboardLayout>;
}
