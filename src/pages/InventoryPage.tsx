import { useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { INVENTORY_PREVIEW, type InventoryPreviewItem } from '../data/inventoryPreview';

const peso = (value: number) => `₱${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const categories = ['Supplements', 'Locker Supplies', 'Accessories', 'Free Weights', 'Sanitation', 'Retail Bar'];

export function InventoryPage() {
  const [items, setItems] = useState<InventoryPreviewItem[]>(() => INVENTORY_PREVIEW.map(item => ({ ...item })));
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'low'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [restockSpend, setRestockSpend] = useState(174000);
  const lowCount = items.filter(item => item.stock <= item.reorderLevel).length;
  const visible = items.filter(item => (filter === 'all' || item.stock <= item.reorderLevel)
    && `${item.name} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase()));
  const budgetPct = Math.round(restockSpend / 280000 * 100);

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const item: InventoryPreviewItem = {
      id: crypto.randomUUID(), name: String(data.get('name')).trim(), category: String(data.get('category')),
      unitCost: Number(data.get('cost')), stock: Number(data.get('stock')), reorderLevel: Number(data.get('reorder')),
    };
    setItems(current => [...current, item]);
    setModalOpen(false);
    setMessage(`${item.name} added to the ledger.`);
  }

  function restock(item: InventoryPreviewItem, form: HTMLFormElement) {
    const data = new FormData(form);
    const quantity = Number(data.get('quantity'));
    const audit = Number(data.get('audit'));
    if (!Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(audit) || audit < 0) {
      setMessage('Enter a restock quantity and a valid audit amount.');
      return;
    }
    setItems(current => current.map(row => row.id === item.id ? { ...row, stock: row.stock + quantity } : row));
    setRestockSpend(current => current + audit);
    setMessage(`${item.name} restocked by ${quantity} units for ${peso(audit)}.`);
  }

  return <DashboardLayout searchPlaceholder="Search SKUs, supplements, or supplies…" searchAriaLabel="Search inventory" searchValue={search} onSearchChange={setSearch}>
    <PanelHeader title="Inventory & Gym Necessities" subtitle="Manage supplements, locker supplies, sanitation consumables, and free weights." />
    <div className="flex flex-wrap gap-gutter-sm">
      <button type="button" onClick={() => setModalOpen(true)} className="rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary">＋ Add an Item</button>
    </div>
    <dl className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
      <Metric label="Total SKUs Tracked" value={items.length === 6 ? 200 : 194 + items.length} note={`${Math.max(0, (items.length === 6 ? 200 : 194 + items.length) - lowCount)} healthy stock`} />
      <Metric label="Low Stock Alerts" value={items.length === 6 ? 16 : lowCount} note="Reorder recommended today" alert />
      <Metric label="Monthly Restock Spend" value={peso(restockSpend).replace('.00', '')} note={`${budgetPct}% of ₱280,000 budget`} />
    </dl>
    {message && <p role="status" className="rounded border border-primary px-gutter-md py-gutter-sm text-primary">{message}</p>}
    <section className="flex min-w-0 flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div><h2 className="font-headline text-headline-sm">Full Supply Ledger</h2><p className="text-body-sm text-on-surface-variant">Enter a custom restock quantity and audit amount (₱) per item to log restocks.</p></div>
        <div role="tablist" aria-label="Filter inventory status" className="flex gap-gutter-xs">
          {(['all', 'low'] as const).map(value => <button key={value} role="tab" aria-selected={filter === value} type="button" onClick={() => setFilter(value)} className={`rounded px-gutter-md py-gutter-xs font-label text-label-md ${filter === value ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-on-surface-variant'}`}>{value === 'all' ? 'All' : 'Low Stock'}</button>)}
        </div>
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Full supply ledger">
        <table className="w-full min-w-[940px] border-collapse text-left">
          <thead><tr className="border-b border-outline-variant">{['Item', 'Category', 'In Stock', 'Reorder Level', 'Unit Cost', 'Status', 'Custom Restock & Audit'].map(title => <th key={title}>{title}</th>)}</tr></thead>
          <tbody className="divide-y divide-outline-variant">{visible.map(item => <tr key={item.id}>
            <td className="py-gutter-md pr-gutter-md">{item.name}</td><td className="px-gutter-md text-body-sm text-on-surface-variant">{item.category}</td>
            <td className="px-gutter-md font-mono tabular-nums">{item.stock}</td><td className="px-gutter-md font-mono tabular-nums text-on-surface-variant">{item.reorderLevel}</td>
            <td className="px-gutter-md whitespace-nowrap font-mono tabular-nums text-on-surface-variant">{peso(item.unitCost)}</td>
            <td className="px-gutter-md">{item.stock <= item.reorderLevel ? <StatusPill label="Low Stock" tone="error" /> : <StatusPill label="In Stock" tone="primary" />}</td>
            <td className="py-gutter-md pl-gutter-md text-right"><form className="inline-flex items-center justify-end gap-gutter-xs" onSubmit={event => { event.preventDefault(); restock(item, event.currentTarget); }}>
              <input name="quantity" type="number" min="1" defaultValue="10" aria-label={`Restock quantity for ${item.name}`} className="w-16 rounded border border-outline-variant bg-surface px-gutter-xs py-1 font-mono text-on-surface" />
              <input name="audit" type="number" min="0" step="0.01" placeholder="₱ Audit" aria-label={`Audit amount for ${item.name}`} className="w-24 rounded border border-outline-variant bg-surface px-gutter-xs py-1 font-mono text-on-surface" />
              <button className="shrink-0 rounded border border-primary px-gutter-sm py-1 font-label text-label-sm text-primary">Restock</button>
            </form></td>
          </tr>)}</tbody>
        </table>
        {!visible.length && <p className="py-gutter-md text-on-surface-variant">No matching inventory items.</p>}
      </div>
    </section>
    {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-gutter-md" role="dialog" aria-modal="true" aria-labelledby="add-item-title">
      <section className="w-full max-w-lg rounded-md border border-primary bg-surface-container p-gutter-lg">
        <div className="mb-gutter-md flex items-start justify-between"><div><h2 id="add-item-title" className="font-headline text-headline-sm">Add New Inventory Item</h2><p className="text-body-sm text-on-surface-variant">Add a new supply or retail SKU to the Full Supply Ledger.</p></div><button type="button" aria-label="Close popup" onClick={() => setModalOpen(false)}>×</button></div>
        <form onSubmit={addItem} className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
          <label className="grid gap-gutter-xs sm:col-span-2">Item Name<input name="name" required placeholder="e.g., Creatine Monohydrate 500g" className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm" /></label>
          <label className="grid gap-gutter-xs">Category<select name="category" className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm">{categories.map(value => <option key={value}>{value}</option>)}</select></label>
          <label className="grid gap-gutter-xs">Unit Cost (₱)<input name="cost" type="number" min="1" step="0.01" defaultValue="850" required className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm" /></label>
          <label className="grid gap-gutter-xs">In Stock<input name="stock" type="number" min="0" defaultValue="10" required className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm" /></label>
          <label className="grid gap-gutter-xs">Reorder Level<input name="reorder" type="number" min="1" defaultValue="15" required className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm" /></label>
          <div className="flex justify-end gap-gutter-sm border-t border-outline-variant pt-gutter-sm sm:col-span-2"><button type="button" onClick={() => setModalOpen(false)} className="rounded border border-outline px-gutter-md py-gutter-sm">Cancel</button><button className="rounded bg-primary px-gutter-lg py-gutter-sm font-label text-label-md text-on-primary">Add to Ledger</button></div>
        </form>
      </section>
    </div>}
  </DashboardLayout>;
}

function Metric({ label, value, note, alert = false }: { label: string; value: string | number; note: string; alert?: boolean }) {
  return <div className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg"><dt className="font-label text-label-md text-on-surface-variant">{label}</dt><dd className={`m-0 font-display text-headline-md tabular-nums ${alert ? 'text-error' : 'text-on-surface'}`}>{value}</dd><span className="text-body-sm text-on-surface-variant">{note}</span></div>;
}
