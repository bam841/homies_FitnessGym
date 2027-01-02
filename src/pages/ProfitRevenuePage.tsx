import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { OwnerMetric, OwnerPanel } from '../components/OwnerPanel';
import { PanelHeader } from '../components/PanelHeader';
import { formatPeso } from '../hooks/useMembershipBooking';
import type { CashReport } from '../lib/cashReport';
import { supabase } from '../lib/supabase';
import { manilaDate } from '../lib/trainingBooking';

const streamLabels: Record<string, string> = {
  membership: 'Memberships', annual_club: 'Memberships', day_pass: 'Memberships',
  personal_training: 'Coaching', merch_sale: 'Retail Bar',
};

export function ProfitRevenuePage() {
  const [search, setSearch] = useState('');
  const [report, setReport] = useState<CashReport>();
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();
    void supabase.rpc('owner_cash_report', { p_anchor: manilaDate.format(new Date()), p_period: 'month' })
      .abortSignal(controller.signal).then(({ data, error }) => {
        if (controller.signal.aborted) return;
        setLoadError(error ? 'The revenue ledger could not be loaded.' : '');
        if (data) setReport(data as CashReport);
      });
    return () => controller.abort();
  }, []);

  const revenue = report?.inflow ?? 0;
  const streamAmount = (categories: string[]) => report?.entries
    .filter(row => row.type === 'inflow' && categories.includes(row.category))
    .reduce((total, row) => total + Number(row.amount), 0) ?? 0;

  return <DashboardLayout searchPlaceholder="Search invoices, streams, or transactions…" searchAriaLabel="Search transactions" searchValue={search} onSearchChange={setSearch}>
    <PanelHeader title="Profit & Revenue Ledger" subtitle="Monthly Philippine Peso (₱) income, operating expenses, and net margin performance." />
    {loadError && <p role="alert" className="text-error">{loadError}</p>}
    {!report && !loadError && <p role="status">Loading revenue ledger…</p>}
    {report && <>
      <dl className="grid gap-gutter-md sm:grid-cols-3">
        <OwnerMetric label="Gross Revenue" value={formatPeso(report.inflow)} note="This month" />
        <OwnerMetric label="Operating Expenses" value={formatPeso(report.outflow)} note="Recorded expenses" />
        <OwnerMetric label="Net Monthly Profit" value="—" accent note="— net margin" />
      </dl>
      <dl className="grid gap-gutter-md sm:grid-cols-3">
        {[
          ['Memberships', ['membership', 'annual_club', 'day_pass']],
          ['Personal Coaching', ['personal_training']],
          ['Retail & Supplement Bar', ['merch_sale']],
        ].map(([label, categories]) => {
          const amount = streamAmount(categories as string[]);
          return <OwnerMetric key={String(label)} label={String(label)} value={formatPeso(amount)} note={`${revenue ? Math.round(amount / revenue * 100) : 0}% of gross revenue`} />;
        })}
      </dl>
      <OwnerPanel title="Recent Revenue & Expense Entries">
        {report.entries.length ? <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Cash ledger table">
          <table className="w-full text-left">
            <thead><tr><th>Date</th><th>Description</th><th>Stream</th><th>Amount</th></tr></thead>
            <tbody>{report.entries.filter(entry => `${entry.description} ${entry.category}`.toLowerCase().includes(search.toLowerCase())).map(entry => <tr key={entry.id} className="border-t border-outline-variant">
              <td className="whitespace-nowrap py-gutter-sm pr-gutter-sm">{entry.transaction_date}</td>
              <td className="pr-gutter-sm">{entry.description}</td>
              <td className="pr-gutter-sm">{streamLabels[entry.category] ?? entry.category.replace(/_/g, ' ')}</td>
              <td className={`whitespace-nowrap font-mono tabular-nums ${entry.type === 'outflow' ? 'text-error' : 'text-primary'}`}>{entry.type === 'outflow' ? '−' : '+'}{formatPeso(entry.amount)}</td>
            </tr>)}</tbody>
          </table>
        </div> : <p>No transactions this month.</p>}
      </OwnerPanel>
    </>}
  </DashboardLayout>;
}
