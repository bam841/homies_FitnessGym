import { useEffect, useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerPanel, ownerAction, ownerInput, ownerSecondary } from '../components/OwnerPanel';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { useOwnerOperation } from '../hooks/useOwnerOperation';
import { supabase } from '../lib/supabase';

interface Equipment {
  id: string;
  name: string;
  zone: string;
  status: 'operational' | 'maintenance';
  notice: string | null;
}

export function EquipmentPage() {
  const [items, setItems] = useState<Equipment[]>([]);
  const [query, setQuery] = useState('');
  const [loadError, setLoadError] = useState('');
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState<Equipment>();
  const { submit, working, error, revision } = useOwnerOperation();

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('equipment_items').select('id,name,zone,status,notice').order('zone').order('name')
      .abortSignal(controller.signal).then(({ data, error: failure }) => {
        if (controller.signal.aborted) return;
        setLoadError(failure ? 'Equipment couldn’t be loaded.' : '');
        if (data) setItems(data as Equipment[]);
      });
    return () => controller.abort();
  }, [revision]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const notice = String(new FormData(event.currentTarget).get('notice') ?? '').trim();
    if (await submit('save_equipment', { p_name: editing.name, p_zone: editing.zone, p_notice: notice || null }, editing.id)) {
      setEditing(undefined);
      setMessage('Equipment status saved.');
    }
  }

  async function setActive(item: Equipment) {
    if (await submit('save_equipment', { p_name: item.name, p_zone: item.zone, p_notice: null }, item.id)) {
      setMessage(`${item.name} marked active.`);
    }
  }

  const visible = items.filter(item => `${item.name} ${item.zone} ${item.status}`.toLowerCase().includes(query.trim().toLowerCase()));
  const activeCount = items.filter(item => item.status === 'operational').length;
  const totalUnits = items.reduce((total, item) => total + (equipmentUnits[item.name] ?? 1), 0);
  const activeUnits = items.reduce((total, item) => total + (item.status === 'operational' ? equipmentUnits[item.name] ?? 1 : 0), 0);
  const uptime = totalUnits ? Math.round(activeUnits / totalUnits * 100) : 100;

  return <DashboardLayout searchPlaceholder="Search machines, zones, or maintenance logs…" searchAriaLabel="Search equipment" searchValue={query} onSearchChange={setQuery}>
    <PanelHeader title="Equipment & Floor Status" subtitle={`${activeUnits} of ${totalUnits} commercial machines active (${items.length - activeCount} in maintenance · ${uptime}% uptime across strength and cardio zones).`} />
    {message && <p role="status">{message}</p>}
    {(error || loadError) && <p role="alert" className="text-error">{error || loadError}</p>}
    {editing && <OwnerPanel title={`Set Maintenance · ${editing.name}`}>
      <form className="grid gap-gutter-sm" onSubmit={event => void save(event)}>
        <label>Maintenance notice<textarea name="notice" className={ownerInput} defaultValue={editing.notice ?? ''} required /></label>
        <div className="flex flex-wrap gap-gutter-sm">
          <button className={ownerAction} disabled={working}>Save status</button>
          <button type="button" className={ownerSecondary} disabled={working} onClick={() => setEditing(undefined)}>Cancel</button>
        </div>
      </form>
    </OwnerPanel>}
    {visible.length ? <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
      {visible.map(item => <section key={item.id} className={`flex h-full min-h-[170px] flex-col justify-between gap-gutter-md rounded-md border bg-surface-container p-gutter-lg ${item.status === 'maintenance' ? 'border-error' : 'border-outline-variant'}`}>
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm text-on-surface">{item.name}</h2><StatusPill label={item.status === 'operational' ? `${equipmentUnits[item.name] ?? 1} / ${equipmentUnits[item.name] ?? 1} Active` : 'Maintenance'} tone={item.status === 'operational' ? 'primary' : 'error'} /></div>
          <p className="break-words text-body-sm text-on-surface-variant">{item.notice || equipmentNotes[item.name] || item.zone}</p>
        </div>
        <div className="flex justify-end border-t border-outline-variant pt-gutter-sm">
          {item.status === 'maintenance' ? <button type="button" className={ownerAction} disabled={working} onClick={() => void setActive(item)}>Set Active</button>
            : <button type="button" className={ownerSecondary} disabled={working} onClick={() => setEditing(item)}>Set Maintenance</button>}
        </div>
      </section>)}
    </div> : <p>No equipment to display.</p>}
  </DashboardLayout>;
}

const equipmentUnits: Record<string, number> = {
  'Olympic Power Racks': 8,
  'Dumbbells & Free Weights': 48,
  'Assault Air Bikes': 6,
  'Cable Crossover #3': 1,
  'Concept2 Rowers': 5,
  'Leg Press & Hack Squat': 3,
  'Turf & Sled Track': 2,
};

const equipmentNotes: Record<string, string> = {
  'Olympic Power Racks': 'J-cups & safety arms inspected; platforms clear.',
  'Dumbbells & Free Weights': 'Handles, collars & calibrated plates checked.',
  'Assault Air Bikes': 'Chain tension & console batteries verified.',
  'Cable Crossover #3': 'Pulley cable replacement scheduled for Dec 29.',
  'Concept2 Rowers': 'Flywheel dampers & PM5 monitors calibrated.',
  'Leg Press & Hack Squat': 'Linear bearings lubricated Dec 24.',
  'Turf & Sled Track': 'Prowler sled runners & turf seams cleared.',
};
