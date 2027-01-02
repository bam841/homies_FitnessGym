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
  const [editing, setEditing] = useState<Equipment | 'new'>();
  const [repair, setRepair] = useState<Equipment>();
  const { submit, working, error, revision } = useOwnerOperation();

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('equipment_items').select('id,name,zone,status,notice').order('zone').order('name')
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setLoadError(error ? 'Equipment couldn’t be loaded.' : '');
        if (data) setItems(data as Equipment[]);
      });
    return () => controller.abort();
  }, [revision]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (await submit('save_equipment', {
      p_name: String(form.get('name')), p_zone: String(form.get('zone')), p_notice: String(form.get('notice')).trim() || null,
    }, typeof editing === 'object' ? editing.id : undefined)) {
      setEditing(undefined);
      setMessage('Equipment status saved.');
    }
  }

  async function recordRepair(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!repair) return;
    const form = new FormData(event.currentTarget);
    if (await submit('record_gym_expense', {
      p_category: 'maintenance', p_description: `${repair.name} · ${form.get('description')}`,
      p_amount: Number(form.get('amount')), p_equipment: repair.id,
    })) {
      setRepair(undefined);
      setMessage('Repair expense recorded.');
    }
  }

  const existing = typeof editing === 'object' ? editing : undefined;
  const visible = items.filter((item) => `${item.name} ${item.zone} ${item.status}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <DashboardLayout searchPlaceholder="Search equipment or zones…" searchAriaLabel="Search equipment" searchValue={query} onSearchChange={setQuery}>
      <PanelHeader title="Equipment & Floor Status" subtitle="Publish maintenance notices and record repair expenses." />
      <button type="button" className={ownerAction} disabled={working} onClick={() => { setEditing('new'); setRepair(undefined); }}>Add equipment</button>
      {message && <p role="status">{message}</p>}
      {(error || loadError) && <p role="alert" className="text-error">{error || loadError}</p>}
      {editing && <OwnerPanel title={existing ? 'Edit equipment status' : 'Add equipment'}>
        <form key={existing?.id ?? 'new'} className="grid gap-gutter-sm" onSubmit={(event) => void save(event)}>
          <label>Name<input name="name" className={ownerInput} defaultValue={existing?.name} required /></label>
          <label>Zone<input name="zone" className={ownerInput} defaultValue={existing?.zone} required /></label>
          <label>Maintenance notice<textarea name="notice" className={ownerInput} defaultValue={existing?.notice ?? ''} />
            <span className="text-body-sm text-on-surface-variant">Clear the notice to mark the equipment operational.</span>
          </label>
          <div className="flex flex-wrap gap-gutter-sm">
            <button className={ownerAction} disabled={working}>Save status</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => setEditing(undefined)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      {repair && <OwnerPanel title={`Repair expense · ${repair.name}`}>
        <form className="grid gap-gutter-sm" onSubmit={(event) => void recordRepair(event)}>
          <label>Description<input name="description" className={ownerInput} required /></label>
          <label>Amount paid (PHP)<input name="amount" className={ownerInput} type="number" min="0.01" step="0.01" required /></label>
          <div className="flex flex-wrap gap-gutter-sm">
            <button className={ownerAction} disabled={working}>Record repair expense</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => setRepair(undefined)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      {visible.length ? <div className="grid gap-gutter-md md:grid-cols-2 xl:grid-cols-3">
        {visible.map((item) => <section key={item.id} className={`flex min-h-[196px] flex-col gap-gutter-sm rounded-md border bg-surface-container p-gutter-lg ${item.status==='maintenance'?'border-error':'border-outline-variant'}`}>
          <div className="flex items-center justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm">{item.name}</h2><StatusPill label={item.status==='operational'?'Active':'Maintenance'} tone={item.status==='operational'?'primary':'error'} /></div>
          <p className="text-body-sm text-on-surface-variant">{item.zone}</p>
          {item.notice && <p className="break-words text-body-sm text-on-surface-variant">{item.notice}</p>}
          <div className="mt-auto flex flex-wrap justify-end gap-gutter-sm border-t border-outline-variant pt-gutter-sm">
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => { setEditing(item); setRepair(undefined); }}>Edit status</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => { setRepair(item); setEditing(undefined); }}>Record repair</button>
          </div>
        </section>)}
      </div> : <p>No equipment to display.</p>}
    </DashboardLayout>
  );
}
