import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RingProgress } from '../components/RingProgress';
import type { CashReport } from '../lib/cashReport';
import { manilaDate } from '../lib/trainingBooking';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerMetric, OwnerPanel, ownerAction } from '../components/OwnerPanel';
import { IMAGES } from '../data/mockData';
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
  const [stock,setStock] = useState<{id:string;name:string;category:string;stock_qty:number;reorder_level:number;selling_price:number}[]>();
  const [stockError,setStockError] = useState('');
  const [cash,setCash] = useState<CashReport>();
  const [cashError,setCashError] = useState('');
  const [overview, setOverview] = useState<Overview>();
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
    void client.from('inventory_items').select('id,name,category,stock_qty,reorder_level,selling_price').order('name').abortSignal(controller.signal).then(({data,error})=>{
      if(controller.signal.aborted)return;
      if(error)setStockError('Inventory could not be loaded.');
      else setStock(data??[]);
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

  return <DashboardLayout>
    <div className="grid items-start gap-gutter-lg xl:grid-cols-[2fr_1fr]">
    <div className="grid min-w-0 gap-gutter-lg">
    <section className="relative isolate flex min-h-48 flex-col items-start justify-center gap-gutter-md overflow-hidden rounded-md border border-outline-variant p-gutter-xl">
      <img src={IMAGES.heroAthlete} alt="" className="absolute inset-0 -z-20 size-full object-cover object-right" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-surface via-surface/95 to-surface/45" />
      <h1 className="font-display text-headline-lg-mobile uppercase md:text-headline-lg">Train Hard <span className="text-primary">Manage Smart</span></h1>
      <Link className={ownerAction} to="/admin/inventory">Review Stock</Link>
    </section>
    <dl className="grid gap-gutter-md md:grid-cols-3">
      <OwnerMetric label="Cash balance" value={overview?formatPeso(overview.cash_balance):'…'} />
      <OwnerMetric label="Visits today" value={overview?.visits_today??'…'} />
      <OwnerMetric label="Stock health" value={stock?`${stock.filter(item=>item.stock_qty>item.reorder_level).length} / ${stock.length}`:'…'} />
    </dl>
    <h2 className="font-headline text-headline-sm">Gym Necessities Categories</h2>
    <div className="grid gap-gutter-md sm:grid-cols-3">
      {[['Supplements','/images/supplements-recovery.jpg'],['Equipment','/images/equip-free-weights.jpg'],['Cardio & Turf','/images/equip-turf.jpg']].map(([name,photo])=><Link key={name} to="/admin/inventory" className="relative flex min-h-40 items-end overflow-hidden rounded-md border border-outline-variant p-gutter-md">
        <img src={photo} alt="" className="absolute inset-0 size-full object-cover opacity-50" /><span className="relative rounded bg-surface/90 px-gutter-sm py-gutter-xs font-label">{name}</span>
      </Link>)}
    </div>
    <OwnerPanel title="Gym Necessities Inventory">
      {stockError?<p role="alert">{stockError}</p>:!stock?<p role="status">Loading inventory…</p>:stock.length?<div className="overflow-x-auto"><table className="w-full text-left"><thead><tr><th>Item</th><th>In Stock</th><th>Price</th><th>Status</th></tr></thead>
        <tbody>{stock.slice(0,8).map(item=><tr key={item.id} className="border-t border-outline-variant"><td>{item.name}</td><td>{item.stock_qty}</td><td>{formatPeso(item.selling_price)}</td><td className={item.stock_qty<=item.reorder_level?'text-error':'text-primary'}>{item.stock_qty<=item.reorder_level?'Low stock':'In stock'}</td></tr>)}</tbody></table></div>:<p>No inventory products.</p>}
      <Link to="/admin/inventory" className="text-primary underline">Manage inventory</Link>
    </OwnerPanel>
    </div>
    <div className="grid min-w-0 gap-gutter-lg">
    {error && <p role="alert" className="text-error">{error}</p>}
    {!overview && !error && <p role="status">Loading gym activity…</p>}
    {overview && <>
      <dl className="grid gap-gutter-md sm:grid-cols-2">
        <OwnerMetric label="Visits today" value={overview.visits_today} />
        <OwnerMetric label="Pass requests awaiting payment" value={overview.pending_passes} />
        <OwnerMetric label="Training requests on hold" value={overview.coaching_pending} />
        <OwnerMetric label="Cash balance this month" value={formatPeso(overview.cash_balance)} />
      </dl>
      <OwnerPanel title="Monthly Cash">
        {cashError ? <p role="alert">{cashError}</p> : !cash ? <p role="status">Loading cash breakdown…</p> : <>
          <div className="flex flex-wrap items-center justify-around gap-gutter-sm">
            <div className="text-center"><p className="font-mono">{formatPeso(cash.inflow)}</p><p className="text-label-sm text-on-surface-variant">Received</p></div>
            <RingProgress size="lg" percentage={cash.inflow ? cash.balance/cash.inflow*100 : 0} centerValue={cash.inflow ? `${Math.round(cash.balance/cash.inflow*100)}%`:'—'} centerSublabel="Balance" />
            <div className="text-center"><p className="font-mono">{formatPeso(cash.outflow)}</p><p className="text-label-sm text-on-surface-variant">Expenses</p></div>
          </div>
          <div className="grid grid-cols-3 gap-gutter-sm border-t border-outline-variant pt-gutter-md">
            {[['Memberships',['membership','annual_club','day_pass']],['Coaching',['personal_training']],['Retail',['merch_sale']]].map(([label,categories])=>{
              const amount=cash.entries.filter(row=>row.type==='inflow'&&(categories as string[]).includes(row.category)).reduce((sum,row)=>sum+Number(row.amount),0);
              return <div key={String(label)} className="min-w-0"><p className="text-label-sm text-on-surface-variant">{label}</p><div className="my-1 h-1 rounded bg-outline-variant"><div className="h-1 rounded bg-primary" style={{width:`${cash.inflow?amount/cash.inflow*100:0}%`}} /></div><p className="break-all font-mono text-label-sm">{formatPeso(amount)}</p></div>;
            })}
          </div>
        </>}
      </OwnerPanel>
      <div className="grid gap-gutter-md ">
        <OwnerPanel title="Low Stock">
          <p>{overview.low_stock} products at or below their thresholds.</p>
          <Link className="w-fit text-primary underline" to="/admin/inventory">View inventory</Link>
        </OwnerPanel>
        <OwnerPanel title="Equipment Maintenance">
          <p>{overview.maintenance} active maintenance notices.</p>
          <Link className="w-fit text-primary underline" to="/admin/equipment">View equipment</Link>
        </OwnerPanel>
      </div>
    </>}
      <OwnerPanel title="Today’s Restock Queue">
        {stock?.filter(item=>item.stock_qty<=item.reorder_level).map(item=><div key={item.id} className="flex justify-between gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-sm"><span>{item.name}</span><span className="font-mono text-error">{item.stock_qty} left</span></div>)}
        {stock&&!stock.some(item=>item.stock_qty<=item.reorder_level)&&<p>No products need restocking.</p>}
        <Link to="/admin/inventory" className="text-primary underline">Review restock</Link>
      </OwnerPanel>
    </div>
    </div>
  </DashboardLayout>;
}
