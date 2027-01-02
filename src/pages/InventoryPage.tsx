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
  selling_price: number;
  reorder_level: number;
}

export function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState<{ product: Product; action: 'sale' | 'restock' }>();
  const [editing, setEditing] = useState<Product | 'new'>();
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
    void supabase.from('inventory_items').select('id,sku,name,category,stock_qty,selling_price,reorder_level')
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
    const { product, action } = selected;
    if (await submit('record_inventory_movement', {
      p_item: product.id, p_kind: action, p_quantity: Number(quantity),
      p_expected_unit_price: action === 'sale' ? product.selling_price : null,
    })) {
      setSelected(undefined);
      setMessage(action === 'sale' ? 'Cash sale recorded.' : 'Stock replenished.');
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (await submit('save_inventory_product', {
      p_sku: String(fields.get('sku')), p_name: String(fields.get('name')), p_category: String(fields.get('category')),
      p_price: Number(fields.get('price')), p_threshold: Number(fields.get('threshold')),
    }, typeof editing === 'object' ? editing.id : undefined)) {
      setEditing(undefined);
      setMessage('Product saved.');
    }
  }
  const existing = typeof editing === 'object' ? editing : undefined;

  return (
    <DashboardLayout searchPlaceholder="Search products or SKUs…" searchAriaLabel="Search inventory" searchValue={search} onSearchChange={setSearch}>
      <PanelHeader title="Inventory & Gym Necessities" subtitle="Manage products, restock inventory, and record cash sales." />
      <dl className="grid gap-gutter-md sm:grid-cols-3">
        <OwnerMetric label="Total SKUs Tracked" value={products.length} note={`${products.length-lowCount} healthy stock`} />
        <OwnerMetric label="Low Stock Alerts" value={<span className="text-error">{lowCount}</span>} note="Reorder recommended today" />
        <OwnerMetric label="Units in stock" value={products.reduce((total, product) => total + product.stock_qty, 0)} note="Across the supply ledger" />
      </dl>
      {message && <p role="status">{message}</p>}
      {(error || loadError) && <p role="alert" className="text-error">{error || loadError}</p>}
      {selected && <OwnerPanel title={selected.action === 'sale' ? 'Confirm cash sale' : 'Restock product'}>
        <form onSubmit={(event) => void record(event)} className="grid gap-gutter-sm">
          <p>{selected.product.name}</p>
          <label className="grid max-w-48 gap-gutter-xs">Quantity
            <input className={ownerInput} value={quantity} onChange={(event) => setQuantity(event.target.value)} type="number"
              min={1} max={selected.action === 'sale' ? selected.product.stock_qty : 1000000} step={1} required />
          </label>
          {selected.action === 'sale' && <p>Cash due {formatPeso(Number(quantity) * selected.product.selling_price)}</p>}
          <div className="flex flex-wrap gap-gutter-sm">
            <button className={ownerAction} disabled={working}>{selected.action === 'sale' ? 'Record cash received' : 'Save restock'}</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => setSelected(undefined)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      {editing && <OwnerPanel title={existing ? 'Edit product' : 'Add product'}>
        <form key={existing?.id ?? 'new'} className="grid gap-gutter-sm sm:grid-cols-2" onSubmit={(event) => void save(event)}>
          <label>SKU<input name="sku" className={ownerInput} defaultValue={existing?.sku} required /></label>
          <label>Name<input name="name" className={ownerInput} defaultValue={existing?.name} required /></label>
          <label>Category<select name="category" className={ownerInput} defaultValue={existing?.category}>
            {Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select></label>
          <label>Unit price (PHP)<input name="price" className={ownerInput} type="number" min="0" step="0.01" defaultValue={existing?.selling_price} required /></label>
          <label>Low-stock threshold<input name="threshold" className={ownerInput} type="number" min="0" step="1" defaultValue={existing?.reorder_level ?? 5} required /></label>
          <div className="flex flex-wrap items-end gap-gutter-sm">
            <button className={ownerAction} disabled={working}>Save product</button>
            <button type="button" className={ownerSecondary} disabled={working} onClick={() => setEditing(undefined)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-sm">Full Supply Ledger</h2>
          <div className="flex flex-wrap items-center gap-gutter-xs"><div role="group" aria-label="Stock filter">{['all','low'].map(value=><button key={value} type="button" aria-pressed={filter===value} onClick={()=>setFilter(value)} className={`rounded px-gutter-md py-gutter-xs text-label-md ${filter===value?'bg-primary text-on-primary':'bg-surface-container-high text-on-surface-variant'}`}>{value==='all'?'All':'Low Stock'}</button>)}</div>
          <button className="rounded border border-outline-variant px-gutter-sm py-gutter-xs text-label-md hover:text-primary" disabled={working} onClick={() => { setEditing('new'); setSelected(undefined); }}>Add product</button></div>
        </div>
        {visible.length ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Inventory table">
          <table className="w-full text-left">
            <thead><tr><th>Product</th><th>Category</th><th>In stock</th><th>Reorder level</th><th>Unit price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{visible.map((product) => (
              <tr key={product.id} className="border-t border-outline-variant">
                <td className="py-gutter-sm pr-gutter-sm"><p>{product.name}</p><p className="font-mono text-label-sm text-on-surface-variant">{product.sku}</p></td>
                <td className="pr-gutter-sm text-on-surface-variant">{categories[product.category]}</td>
                <td className="pr-gutter-sm tabular-nums">{product.stock_qty}</td>
                <td className="pr-gutter-sm tabular-nums">{product.reorder_level}</td>
                <td className="pr-gutter-sm tabular-nums">{formatPeso(product.selling_price)}</td>
                <td className="pr-gutter-sm"><StatusPill tone={product.stock_qty <= product.reorder_level ? 'error' : 'primary'} label={product.stock_qty <= product.reorder_level ? 'Low Stock' : 'In Stock'} /></td>
                <td><div className="flex flex-wrap justify-end gap-gutter-sm">
                  {(['sale', 'restock'] as const).map((action) => <button key={action} type="button" className="rounded border border-primary px-gutter-sm py-gutter-xs font-label text-label-sm text-primary disabled:opacity-50" disabled={working || (action === 'sale' && (!product.stock_qty || !product.selling_price))}
                    onClick={() => { setQuantity('1'); setSelected({ product, action }); setEditing(undefined); setMessage(''); }}>{action === 'sale' ? 'Sell' : 'Restock'}</button>)}
                  <button type="button" className="text-primary underline" disabled={working} onClick={() => { setEditing(product); setSelected(undefined); }}>Edit</button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <p>{revision ? 'No matching products.' : 'No products to display.'}</p>}
      </section>
    </DashboardLayout>
  );
}
