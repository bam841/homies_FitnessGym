import { PortalSkeleton } from '../components/PortalSkeleton';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RingProgress } from '../components/RingProgress';
import type { CashReport } from '../lib/cashReport';
import { manilaDate } from '../lib/trainingBooking';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerPanel, ownerAction } from '../components/OwnerPanel';
import { MaterialIcon } from '../components/MaterialIcon';
import { formatPeso } from '../hooks/useMembershipBooking';
import { supabase } from '../lib/supabase';

interface Overview {
  visits_today: number;
  pending_passes: number;
  low_stock: number;
  maintenance: number;
  coaching_pending: number;
  cash_balance: number;
}

export function DashboardOverviewPage() {
  const [stock,setStock] = useState<{id:string;name:string;category:string;stock_qty:number;reorder_level:number;selling_price:number;unit_cost:number}[]>();
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [stockError,setStockError] = useState('');
  const [cash,setCash] = useState<CashReport>();
  const [cashError,setCashError] = useState('');
  const [overview, setOverview] = useState<Overview>();
  const [memberCount, setMemberCount] = useState<number>();
  const [error, setError] = useState('');
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const controller = new AbortController();
    const refresh = () => void client.rpc('owner_overview').abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return;
      setError(error ? 'Overview metrics couldn’t be loaded.' : '');
      if (data) setOverview(data as Overview);
    });
    void client.from('inventory_items').select('id,name,category,stock_qty,reorder_level,selling_price,unit_cost').order('name').abortSignal(controller.signal).then(({data,error})=>{
      if(controller.signal.aborted)return;
      if(error)setStockError('Inventory could not be loaded.');
      else setStock(data??[]);
    });
    void client.from('members').select('user_id').limit(1000).abortSignal(controller.signal).then(({ data }) => {
      if (!controller.signal.aborted && data) setMemberCount(data.length);
    });
    void client.rpc('owner_cash_report',{p_anchor:manilaDate.format(new Date()),p_period:'month'}).abortSignal(controller.signal).then(({data,error})=>{
      if(controller.signal.aborted)return;
      if(error)setCashError('Cash breakdown could not be loaded.');
      else setCash(data as CashReport);
    });
    refresh();
    const timer = window.setInterval(refresh, 30000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);

  const lowStock = stock?.filter(item => item.stock_qty <= item.reorder_level) ?? [];
  const stocked = stock?.filter(item => item.stock_qty > 0).length ?? 0;
  const stockPercent = stock?.length ? stocked / stock.length * 100 : 0;
  const balancePercent = cash?.inflow ? cash.balance / cash.inflow * 100 : 0;
  const visible = stock?.filter(item => (!lowOnly || item.stock_qty <= item.reorder_level) && `${item.name} ${item.category}`.toLowerCase().includes(search.toLowerCase()));
  const photo = (category: string) => `/images/stitch/${category === 'supplement' ? 'inv_supplements.jpg' : category === 'equipment_part' ? 'inv_weights.jpg' : 'why_choose_equipment.jpg'}`;
  return <DashboardLayout searchPlaceholder="Search equipment, supplies, or transactions…" searchAriaLabel="Search overview inventory" searchValue={search} onSearchChange={setSearch}>
    <div className="overview-workspace grid items-start gap-gutter-lg">
      <div className="grid min-w-0 gap-gutter-lg">
        <section className="relative isolate flex min-h-[236px] flex-col items-start justify-center gap-gutter-md overflow-hidden rounded-md border border-outline-variant p-gutter-xl">
          <img src="/images/stitch/hero_gym_athlete.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover object-right" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-surface via-surface/80 to-surface/20" />
          <p className="font-label text-label-sm uppercase text-on-surface-variant">Club operations · Q{Math.floor(Number(manilaDate.format(new Date()).slice(5,7))/3-.01)+1}</p>
          <h1 className="max-w-lg font-display text-headline-lg-mobile uppercase md:text-headline-lg">Train Hard <span className="text-primary">Manage Smart</span></h1>
          <div className="flex flex-wrap items-center gap-gutter-md"><Link className={ownerAction + ' text-label-md'} to="/admin/inventory">Review Stock</Link><span className="font-mono text-body-sm text-on-surface-variant">{lowStock.length} items need restock</span></div>
        </section>
        {cashError && <p role="alert">{cashError}</p>}
        <section aria-label="Key performance metrics" className="overview-kpis grid gap-gutter-md md:grid-cols-3">
          {[['Net Profit','trending_up','—','This month'],['Gross Revenue','account_balance_wallet',cash ? formatPeso(cash.inflow) : '…','This month'],['Stock Health','inventory',stock ? `${stocked} / ${stock.length}` : '…','SKUs in stock']].map(([label,icon,value,note]) => <article key={label} className="flex min-h-[184px] min-w-0 flex-col justify-between gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
            <div className="flex items-center gap-gutter-sm"><span className="grid size-8 shrink-0 place-items-center rounded bg-surface-container-highest text-primary"><MaterialIcon name={icon} className="text-body-lg" /></span><h2 className="font-label text-label-md text-on-surface-variant">{label}</h2></div>
            <div className="flex items-end justify-between gap-gutter-xs"><div className="min-w-0"><p className="whitespace-nowrap font-display text-[clamp(1.35rem,2vw,1.75rem)] tabular-nums">{value}</p><p className="text-body-sm text-on-surface-variant">{note}</p></div>{label === 'Stock Health' ? <RingProgress percentage={stockPercent} centerValue={`${Math.round(stockPercent)}%`} /> : label === 'Gross Revenue' ? <RingProgress percentage={0} centerValue="—" /> : null}</div>
          </article>)}
        </section>
        <section className="grid gap-gutter-md">
          <div className="flex justify-between gap-gutter-sm"><h2 className="font-headline text-headline-sm">Gym Necessities Categories</h2><Link to="/admin/inventory" className="text-label-md text-on-surface-variant hover:text-primary">See all</Link></div>
          <div className="grid gap-gutter-md sm:grid-cols-3">
            {[['Free Weights','inv_weights.jpg'],['Supplements','inv_supplements.jpg'],['Cardio & Turf','why_choose_equipment.jpg']].map(([name,file]) => <Link key={name} to="/admin/inventory" className="relative flex h-44 items-end overflow-hidden rounded-md border border-outline-variant p-gutter-md">
              <img src={'/images/stitch/'+file} alt="" className="absolute inset-0 size-full object-cover opacity-70" /><div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" /><span className="relative rounded border border-outline-variant bg-surface-container px-gutter-md py-gutter-xs font-label text-label-md">{name}</span>
            </Link>)}
          </div>
        </section>
        <section className="grid min-w-0 gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm"><div><h2 className="font-headline text-headline-sm">Gym Necessities Inventory</h2><p className="mt-1 text-body-sm text-on-surface-variant">Track daily consumables, locker room supplies, and retail stock levels.</p></div>
            <div className="flex gap-1" role="group" aria-label="Filter inventory">{[false,true].map(low => <button key={String(low)} type="button" aria-pressed={lowOnly===low} onClick={()=>setLowOnly(low)} className={`rounded px-gutter-md py-gutter-xs text-label-md ${lowOnly===low?'bg-primary text-on-primary':'bg-surface-container-high text-on-surface-variant'}`}>{low?'Low Stock':'All'}</button>)}</div>
          </div>
          {stockError ? <p role="alert">{stockError}</p> : !stock ? <PortalSkeleton label="Loading inventory…" /> : <div className="overflow-x-auto"><table className="overview-inventory w-full text-left"><thead><tr><th>Item</th><th>Category</th><th>In stock</th><th>Unit cost</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>{visible?.slice(0,8).map(item => <tr key={item.id} className="border-t border-outline-variant"><td>{item.name}</td><td className="text-body-sm capitalize text-on-surface-variant">{item.category.replace(/_/g,' ')}</td><td className="font-mono">{item.stock_qty}</td><td className="font-mono text-on-surface-variant">{item.unit_cost == null ? '—' : formatPeso(item.unit_cost)}</td><td><span className={`inline-flex rounded px-gutter-sm py-gutter-xs text-label-sm ${item.stock_qty<=item.reorder_level?'bg-error text-on-error':'bg-primary-container text-on-primary-container'}`}>{item.stock_qty<=item.reorder_level?'Low Stock':'In Stock'}</span></td><td><Link to="/admin/inventory" className="inline-flex rounded border border-primary px-gutter-sm py-gutter-xs text-label-sm text-primary">Restock</Link></td></tr>)}</tbody></table>{!visible?.length && <p className="py-4">No matching products.</p>}</div>}
        </section>
      </div>
      <aside className="overview-rail grid min-w-0 gap-gutter-lg">
        {error && <p role="alert">{error}</p>}
        <section aria-label="Club snapshot" className="grid grid-cols-3 gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-md text-center">
          {[['groups',memberCount,'Members'],['warning',overview?.low_stock,'Low SKUs'],['receipt_long',cash ? formatPeso(cash.outflow) : undefined,'Expenses']].map(([icon,value,label]) => <div key={label} className="grid justify-items-center gap-gutter-xs border-r border-outline-variant last:border-0"><MaterialIcon name={String(icon)} className="text-body-lg text-primary" /><p className="break-all font-mono text-mono-md">{value ?? '…'}</p><p className="text-body-sm text-on-surface-variant">{label}</p></div>)}
        </section>
        <section aria-label="Monthly cash breakdown" className="grid gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
          {!cash ? <PortalSkeleton label="Loading cash breakdown…" /> : <>
            <div className="flex items-center justify-between gap-gutter-xs"><div className="min-w-0 text-center"><p className="break-all font-mono text-mono-md">{formatPeso(cash.inflow)}</p><p className="text-body-sm text-on-surface-variant">Revenue</p></div><RingProgress size="lg" percentage={balancePercent} centerValue="—" centerSublabel="Margin" /><div className="min-w-0 text-center"><p className="break-all font-mono text-mono-md">—</p><p className="text-body-sm text-on-surface-variant">Net Profit</p></div></div>
            <div className="grid grid-cols-3 gap-gutter-md border-t border-outline-variant pt-gutter-sm">{[['Memberships',['membership','annual_club','day_pass']],['Coaching',['personal_training']],['Retail Bar',['merch_sale']]].map(([label,categories]) => {const amount=cash.entries.filter(row=>row.type==='inflow'&&(categories as string[]).includes(row.category)).reduce((sum,row)=>sum+Number(row.amount),0);return <div key={String(label)} className="min-w-0"><p className="text-body-sm text-on-surface-variant">{label}</p><div className="my-1 h-1.5 overflow-hidden rounded bg-outline-variant"><div className="h-full rounded bg-primary" style={{width:`${cash.inflow?amount/cash.inflow*100:0}%`}} /></div><p className="break-all font-mono text-label-sm">{formatPeso(amount)}</p></div>;})}</div>
          </>}
        </section>
        <div className="grid grid-cols-2 gap-gutter-md">
          <Link to="/admin/equipment" className="grid justify-items-center gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-md text-center"><p className="text-label-md text-on-surface-variant">Equipment Uptime</p><RingProgress percentage={0} centerValue="—" /><span className="text-body-sm text-on-surface-variant">{overview?.maintenance ?? '…'} maintenance notices</span></Link>
          <Link to="/admin/inventory" className="grid justify-items-center gap-gutter-sm rounded-md border border-outline-variant bg-surface-container p-gutter-md text-center"><p className="text-label-md text-on-surface-variant">Restock Budget</p><RingProgress percentage={0} centerValue="—" /><span className="text-body-sm text-on-surface-variant">— / —</span></Link>
        </div>
        <OwnerPanel title="Today's Restock Queue">
          {lowStock.map(item=><Link to="/admin/inventory" key={item.id} className="flex items-center gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-sm"><img src={photo(item.category)} alt="" className="size-12 shrink-0 rounded object-cover" /><div className="grid min-w-0 flex-1 gap-gutter-xs"><div className="flex justify-between gap-gutter-xs"><span className="text-label-md">{item.name}</span><span className="shrink-0 font-mono text-label-sm text-error">{item.stock_qty} left</span></div><div className="h-1.5 overflow-hidden rounded bg-outline-variant"><div className="h-full bg-primary" style={{width:`${Math.min(100,item.stock_qty/Math.max(1,item.reorder_level)*100)}%`}} /></div></div></Link>)}
          {stock && !lowStock.length && <p>No products need restocking.</p>}
        </OwnerPanel>
      </aside>
    </div>
  </DashboardLayout>;
}
