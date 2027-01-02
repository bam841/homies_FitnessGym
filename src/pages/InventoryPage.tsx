import { useEffect, useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerMetric, OwnerPanel, ownerAction, ownerInput, ownerSecondary } from '../components/OwnerPanel';
import { PanelHeader } from '../components/PanelHeader';
import { StatusPill } from '../components/StatusPill';
import { useOwnerOperation } from '../hooks/useOwnerOperation';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';

const categories = { merch: 'Merchandise', supplement: 'Supplements', supply: 'Supplies', equipment_part: 'Equipment parts' };

interface Product {
  id: string;
  sku: string;
  name: string;
  category: keyof typeof categories;
  stock_qty: number;
  unit_cost: number;
  reorder_level: number;
}

export function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<Product>();
  const [quantity, setQuantity] = useState('1');
  const [message, setMessage] = useState('');
  const { submit, working, error, revision } = useOwnerOperation();
  const lowCount = products.filter((product) => product.stock_qty <= product.reorder_level).length;
  const visible = products.filter((product) => (
    (filter === 'all' || (filter === 'low' && product.stock_qty <= product.reorder_level) || product.category === filter)
    && `${product.name} ${product.sku}`.toLowerCase().includes(search.trim().toLowerCase())
  ));

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.from('inventory_items').select('id,sku,name,category,stock_qty,unit_cost,reorder_level')
      .order('name').abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setLoadError(error ? 'Products couldn’t be loaded.' : '');
        if (data) setProducts(data as Product[]);
      });
    return () => controller.abort();
  }, [revision]);

  async function record(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    if (await submit('record_inventory_movement', {
      p_item: selected.id, p_kind: 'restock', p_quantity: Number(quantity),
      p_expected_unit_price: null,
    })) {
      setSelected(undefined);
      setMessage('Stock replenished.');
    }
  }

  return (
    <DashboardLayout searchPlaceholder="Search SKUs, supplements, or supplies…" searchAriaLabel="Search inventory" searchValue={search} onSearchChange={setSearch}>
      <PanelHeader title="Inventory & Gym Necessities" subtitle="Manage supplements, locker supplies, sanitation consumables, and free weights." />
      <dl className="grid gap-gutter-md sm:grid-cols-3">
        <OwnerMetric label="Total SKUs Tracked" value={products.length} note={`${products.length-lowCount} healthy stock`} />
        <OwnerMetric label="Low Stock Alerts" value={<span className="text-error">{lowCount}</span>} note="Reorder recommended today" />
        <OwnerMetric label="Monthly Restock Spend" value="—" note="— of — budget" />
      </dl>
      {message && <p role="status">{message}</p>}
      {(error || loadError) && <p role="alert" className="text-error">{error || loadError}</p>}
      {selected && <OwnerPanel title="Restock product">
        <form onSubmit={(event) => void record(event)} className="grid gap-gutter-sm">
          <p>{selected.name}</p>
          <label className="grid max-w-48 gap-gutter-xs">Quantity
            <input className={ownerInput} value={quantity} onChange={(event) => setQuantity(event.target.value)} type="number"
              min={1} max={1000000} step={1} required />
          </label>
          <div className="flex flex-wrap gap-gutter-sm">
            <button className={ownerAction} disabled={working}>Save restock</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => setSelected(undefined)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm">Full Supply Ledger</h2>
          <div role="group" aria-label="Stock filter" className="flex flex-wrap items-center gap-gutter-xs">{['all','low'].map(value=><button key={value} type="button" aria-pressed={filter===value} onClick={()=>setFilter(value)} className={`rounded px-gutter-md py-gutter-xs text-label-md ${filter===value?'bg-primary text-on-primary':'bg-surface-container-high text-on-surface-variant'}`}>{value==='all'?'All':'Low Stock'}</button>)}</div>
        </div>
        {visible.length ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Inventory table">
          <table className="w-full text-left">
            <thead><tr><th>Item</th><th>Category</th><th>In stock</th><th>Reorder level</th><th>Unit cost</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{visible.map((product) => (
              <tr key={product.id} className="border-t border-outline-variant">
                <td className="py-gutter-sm pr-gutter-sm">{product.name}</td>
                <td className="pr-gutter-sm text-on-surface-variant">{categories[product.category]}</td>
                <td className="pr-gutter-sm tabular-nums">{product.stock_qty}</td>
                <td className="pr-gutter-sm tabular-nums">{product.reorder_level}</td>
                <td className="pr-gutter-sm tabular-nums">{formatPeso(product.unit_cost)}</td>
                <td className="pr-gutter-sm"><StatusPill tone={product.stock_qty <= product.reorder_level ? 'error' : 'primary'} label={product.stock_qty <= product.reorder_level ? 'Low Stock' : 'In Stock'} /></td>
                <td><button type="button" className="rounded border border-primary px-gutter-sm py-gutter-xs font-label text-label-sm text-primary disabled:opacity-50" disabled={working}
                  onClick={() => { setQuantity('10'); setSelected(product); setMessage(''); }}>+10 Restock</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p>{revision ? 'No matching products.' : 'No products to display.'}</p>}
      </section>
    </DashboardLayout>
  );
}
