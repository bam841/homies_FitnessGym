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

  return <DashboardLayout searchPlaceholder="Search machines, zones, or maintenance logs…" searchAriaLabel="Search equipment" searchValue={query} onSearchChange={setQuery}>
    <PanelHeader title="Equipment & Floor Status" subtitle={`${activeCount} of ${items.length} equipment groups active · ${items.length ? Math.round(activeCount / items.length * 100) : 0}% uptime across the floor.`} />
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
      {visible.map(item => <section key={item.id} className={`flex min-h-[196px] flex-col gap-gutter-sm rounded-md border bg-surface-container p-gutter-lg ${item.status === 'maintenance' ? 'border-error' : 'border-outline-variant'}`}>
        <div className="flex items-center justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm">{item.name}</h2><StatusPill label={item.status === 'operational' ? 'Active' : 'Maintenance'} tone={item.status === 'operational' ? 'primary' : 'error'} /></div>
        <p className="break-words text-body-sm text-on-surface-variant">{item.notice || item.zone}</p>
        <div className="mt-auto flex justify-end border-t border-outline-variant pt-gutter-sm">
          {item.status === 'maintenance' ? <button type="button" className={ownerAction} disabled={working} onClick={() => void setActive(item)}>Set Active</button>
            : <button type="button" className={ownerSecondary} disabled={working} onClick={() => setEditing(item)}>Set Maintenance</button>}
        </div>
      </section>)}
    </div> : <p>No equipment to display.</p>}
  </DashboardLayout>;
}
