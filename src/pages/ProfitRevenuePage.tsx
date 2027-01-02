import { useEffect, useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerMetric, OwnerPanel, ownerAction, ownerInput, ownerSecondary } from '../components/OwnerPanel';
import { PanelHeader } from '../components/PanelHeader';
import { useOwnerOperation } from '../hooks/useOwnerOperation';
import { formatPeso } from '../hooks/useMembershipBooking';
import type { CashReport } from '../lib/cashReport';
import { supabase } from '../lib/supabase';
import { manilaDate } from '../lib/trainingBooking';

const expenseCategories = {
  rent: 'Rent', electricity: 'Electricity', free_water: 'Water', payroll: 'Payroll',
  maintenance: 'Maintenance', logistics: 'Logistics', inventory_restock: 'Inventory restock', other: 'Other expense',
};

export function ProfitRevenuePage() {
  const [search, setSearch] = useState('');
  const [period, setPeriod] = useState('month');
  const [anchor, setAnchor] = useState(() => manilaDate.format(new Date()));
  const [state, setState] = useState<{ key: string; report?: CashReport; error?: string }>();
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState('');
  const [exportError, setExportError] = useState('');
  const { submit, working, revision, error } = useOwnerOperation();
  const key = `${period}/${anchor}/${revision}`;
  const report = state?.key === key ? state.report : undefined;
  const loadError = state?.key === key ? state.error : undefined;

  useEffect(() => {
    if (!supabase || !anchor) return;
    const controller = new AbortController();
    void supabase.rpc('owner_cash_report', { p_anchor: anchor, p_period: period })
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (!controller.signal.aborted) setState({ key, report: data as CashReport | undefined, error: error?.message });
      });
    return () => controller.abort();
  }, [anchor, period, key]);

  async function record(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    if (await submit('record_gym_expense', {
      p_category: String(fields.get('category')), p_description: String(fields.get('description')), p_amount: Number(fields.get('amount')),
    })) {
      setRecording(false);
      setMessage('Expense recorded.');
    }
  }

  async function exportReport(kind: 'pdf' | 'xlsx') {
    if (!report) return;
    setExportError('');
    try {
      const { downloadCashPdf, downloadCashSpreadsheet } = await import('../lib/cashReportExport');
      await (kind === 'pdf' ? downloadCashPdf(report) : downloadCashSpreadsheet(report));
    } catch {
      setExportError('The report couldn’t be exported. Try again.');
    }
  }

  return (
    <DashboardLayout searchPlaceholder="Search invoices, streams, or transactions…" searchAriaLabel="Search transactions" searchValue={search} onSearchChange={setSearch}>
      <PanelHeader title="Profit & Revenue Ledger" subtitle="Confirmed cash receipts and recorded expenses in Philippine pesos." />
      {message && <p role="status">{message}</p>}
      {(error || loadError || exportError) && <p role="alert" className="text-error">{error || loadError || exportError}</p>}
      {recording && <OwnerPanel title="Record Expense">
        <form className="grid gap-gutter-sm sm:grid-cols-3" onSubmit={(event) => void record(event)}>
          <label>Category<select className={ownerInput} name="category">
            {Object.entries(expenseCategories).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select></label>
          <label>Description<input className={ownerInput} name="description" required /></label>
          <label>Amount (PHP)<input className={ownerInput} name="amount" type="number" min="0.01" step="0.01" required /></label>
          <div className="flex flex-wrap gap-gutter-sm sm:col-span-3">
            <button className={ownerAction} disabled={working}>Save expense</button>
            <button className={ownerSecondary} type="button" disabled={working} onClick={() => setRecording(false)}>Cancel</button>
          </div>
        </form>
      </OwnerPanel>}
      {!report && !loadError && <p role="status">{anchor ? 'Loading cash report…' : 'Select a report date.'}</p>}
      {report && <>
        <dl className="grid gap-gutter-md sm:grid-cols-3">
          <OwnerMetric label="Gross Revenue" value={formatPeso(report.inflow)} note="Confirmed cash receipts" />
          <OwnerMetric label="Operating Expenses" value={formatPeso(report.outflow)} note="Recorded gym expenses" />
          <OwnerMetric label="Cash Balance" value={formatPeso(report.balance)} accent note={`${report.inflow ? Math.round(report.balance/report.inflow*100) : 0}% of receipts remaining`} />
        </dl>
        <dl className="grid gap-gutter-md sm:grid-cols-3">
          {[
            ['Memberships',['membership','annual_club','day_pass']],
            ['Personal Coaching',['personal_training']],
            ['Retail & Supplement Bar',['merch_sale']],
          ].map(([label,categories])=><OwnerMetric key={String(label)} label={String(label)}
            value={formatPeso(report.entries.filter(row=>row.type==='inflow'&&(categories as string[]).includes(row.category)).reduce((sum,row)=>sum+Number(row.amount),0))} />)}
        </dl>
              <div className="flex flex-wrap items-end gap-gutter-md">
        <label>Report period<select className={ownerInput} value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option><option value="year">Yearly</option>
        </select></label>
        <label>Report date (Manila)<input type="date" className={ownerInput} value={anchor} onChange={(event) => setAnchor(event.target.value)} /></label>
        <button type="button" className={ownerSecondary} disabled={!report} onClick={() => void exportReport('pdf')}>Export PDF</button>
        <button type="button" className={ownerSecondary} disabled={!report} onClick={() => void exportReport('xlsx')}>Export Excel</button>
        <button type="button" className={ownerAction} onClick={() => { setRecording(true); setMessage(''); }}>Record expense</button>
      </div>
        <OwnerPanel title="Recent Revenue & Expense Entries">
          {report.entries.length ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Cash ledger table">
            <table className="w-full text-left">
              <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th></tr></thead>
              <tbody>{report.entries.filter(entry=>`${entry.description} ${entry.category}`.toLowerCase().includes(search.toLowerCase())).map((entry) => (
                <tr key={entry.id} className="border-t border-outline-variant">
                  <td className="whitespace-nowrap py-gutter-sm pr-gutter-sm">{entry.transaction_date}</td>
                  <td className="pr-gutter-sm">{entry.description}</td>
                  <td className="pr-gutter-sm capitalize">{entry.category.replace(/_/g, ' ')}</td>
                  <td className={`whitespace-nowrap font-mono tabular-nums ${entry.type==='outflow'?'text-error':'text-primary'}`}>{entry.type === 'outflow' ? '−' : '+'}{formatPeso(entry.amount)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div> : <p>No transactions in this period.</p>}
        </OwnerPanel>
      </>}
    </DashboardLayout>
  );
}
