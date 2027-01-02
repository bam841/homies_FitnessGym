import { useState, type FormEvent } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { MaterialIcon } from '../components/MaterialIcon';
import { PanelHeader } from '../components/PanelHeader';
import { EXPENSE_AUDIT_CATEGORIES, PROFIT_REVENUE_PREVIEW, type LedgerEntry } from '../data/profitRevenue';

const peso = (amount: number) => `₱${Math.round(amount).toLocaleString('en-US')}`;

export function ProfitRevenuePage() {
  const [search, setSearch] = useState('');
  const [entries, setEntries] = useState<LedgerEntry[]>([...PROFIT_REVENUE_PREVIEW.entries]);
  const [auditedTotal, setAuditedTotal] = useState(0);
  const [category, setCategory] = useState<string>(EXPENSE_AUDIT_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [feedback, setFeedback] = useState(false);

  const expenses = PROFIT_REVENUE_PREVIEW.operatingExpenses + auditedTotal;
  const netProfit = PROFIT_REVENUE_PREVIEW.grossRevenue - expenses;
  const margin = netProfit / PROFIT_REVENUE_PREVIEW.grossRevenue * 100;
  const visibleEntries = entries.filter(entry =>
    `${entry.date} ${entry.description} ${entry.stream} ${entry.amount}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  function logExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const paid = Number(amount);
    const auditDescription = description.trim();
    if (!Number.isFinite(paid) || paid <= 0 || !auditDescription) return;

    setEntries(current => [{
      id: crypto.randomUUID(),
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' }),
      description: auditDescription,
      stream: category,
      amount: paid,
      isExpense: true,
    }, ...current]);
    setAuditedTotal(current => current + paid);
    setAmount('');
    setDescription('');
    setFeedback(true);
  }

  return <DashboardLayout searchPlaceholder="Search invoices, streams, or transactions..." searchAriaLabel="Search transactions" searchValue={search} onSearchChange={setSearch}>
    <PanelHeader title="Profit & Revenue Ledger" subtitle="Monthly Philippine Peso (₱) income, operating expenses, and net margin performance." />

    <section aria-label="Revenue summary" className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
      <article className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <span className="font-label text-label-md text-on-surface-variant">Gross Revenue</span>
        <strong className="font-display text-headline-md tabular-nums text-on-surface">{peso(PROFIT_REVENUE_PREVIEW.grossRevenue)}</strong>
        <span className="font-body text-body-sm tabular-nums text-primary">78% of {peso(PROFIT_REVENUE_PREVIEW.revenueGoal)} goal</span>
      </article>
      <article className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <span className="font-label text-label-md text-on-surface-variant">Operating Expenses</span>
        <strong className="font-display text-headline-md tabular-nums text-on-surface">{peso(expenses)}</strong>
        <span className="font-body text-body-sm text-on-surface-variant">Rent, payroll, utilities & stock</span>
      </article>
      <article className="flex flex-col gap-gutter-xs rounded-md border border-primary bg-surface-container p-gutter-lg">
        <span className="font-label text-label-md text-primary">Net Monthly Profit</span>
        <strong className="font-display text-headline-md tabular-nums text-on-surface">{peso(netProfit)}</strong>
        <span className="font-body text-body-sm tabular-nums text-primary">{auditedTotal ? `${margin.toFixed(1)}% net margin (audited)` : '44.3% net margin (+14.2%)'}</span>
      </article>
    </section>

    <section aria-label="Revenue by stream" className="grid grid-cols-1 gap-gutter-md md:grid-cols-3">
      {PROFIT_REVENUE_PREVIEW.revenueStreams.map(stream => <article key={stream.label} className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
        <span className="font-label text-label-sm uppercase text-on-surface-variant">{stream.label}</span>
        <strong className="font-display text-headline-sm tabular-nums text-on-surface">{peso(stream.amount)}</strong>
        <span className="font-body text-body-sm text-on-surface-variant">{Math.round(stream.amount / PROFIT_REVENUE_PREVIEW.grossRevenue * 100)}% of gross revenue</span>
      </article>)}
    </section>

    <section className="flex min-w-0 flex-col gap-gutter-lg rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface">Recent Revenue & Expense Entries</h2>
          <p className="font-body text-body-sm text-on-surface-variant">Audit operating expenses by category and track verified ledger entries.</p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container-high px-gutter-sm py-1 font-label text-label-sm text-primary">
          <MaterialIcon name="fact_check" className="text-body-md" />Expense Audit Active
        </span>
      </div>

      <form onSubmit={logExpense} className="flex flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface-container-high p-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h3 className="font-label text-label-md text-on-surface">Record Audited Expense</h3>
          {feedback && <span role="status" className="font-body text-body-sm text-primary">Expense audit logged to ledger.</span>}
        </div>
        <div className="grid grid-cols-1 items-start gap-gutter-md md:grid-cols-12">
          <label className="flex flex-col gap-gutter-xs md:col-span-4">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">Expense Category</span>
            <select value={category} onChange={event => setCategory(event.target.value)} required className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:border-primary focus:ring-0">
              {EXPENSE_AUDIT_CATEGORIES.map(option => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-gutter-xs md:col-span-3">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">Amount Paid (₱)</span>
            <input value={amount} onChange={event => setAmount(event.target.value)} type="number" min="1" step="1" required placeholder="14500" className="w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0" />
          </label>
          <label className="flex flex-col gap-gutter-xs md:col-span-5">
            <span className="font-label text-label-sm uppercase text-on-surface-variant">Audit Description</span>
            <textarea value={description} onChange={event => setDescription(event.target.value)} rows={2} required placeholder="Describe what was audited (e.g., Meralco December meter reading & chiller unit check)..." className="w-full resize-y rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-0" />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-t border-outline-variant pt-gutter-xs">
          <span className="font-body text-body-sm text-on-surface-variant">Logged entries deduct from Net Monthly Profit and appear immediately in the ledger below.</span>
          <button type="submit" className="inline-flex items-center gap-gutter-xs rounded bg-primary px-gutter-lg py-gutter-sm font-label text-label-md text-on-primary hover:opacity-90">
            <MaterialIcon name="add_circle" className="text-body-md" />Log Expense Audit
          </button>
        </div>
      </form>

      <div className="min-w-0 overflow-x-auto" tabIndex={0} role="region" aria-label="Revenue and expense ledger">
        <table className="w-full min-w-[600px] border-collapse text-left">
          <thead><tr className="border-b border-outline-variant">
            <th className="py-gutter-sm pr-gutter-md">Date</th>
            <th className="px-gutter-md py-gutter-sm">Description</th>
            <th className="px-gutter-md py-gutter-sm">Stream</th>
            <th className="py-gutter-sm pl-gutter-md text-right">Amount</th>
          </tr></thead>
          <tbody className="divide-y divide-outline-variant">
            {visibleEntries.map(entry => <tr key={entry.id}>
              <td className="whitespace-nowrap py-gutter-md pr-gutter-md font-mono text-mono-md tabular-nums text-on-surface-variant">{entry.date}</td>
              <td className="px-gutter-md py-gutter-md font-body text-body-md text-on-surface">{entry.description}</td>
              <td className="px-gutter-md py-gutter-md font-body text-body-sm text-on-surface-variant">{entry.stream}</td>
              <td className={`whitespace-nowrap py-gutter-md pl-gutter-md text-right font-mono text-mono-md tabular-nums ${entry.isExpense ? 'text-error' : 'text-primary'}`}>{entry.isExpense ? '−' : '+'}{peso(entry.amount)}</td>
            </tr>)}
          </tbody>
        </table>
        {!visibleEntries.length && <p className="py-gutter-md text-on-surface-variant">No matching entries.</p>}
      </div>
    </section>
  </DashboardLayout>;
}
