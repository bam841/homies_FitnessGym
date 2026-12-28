import React, { useCallback } from 'react';
import {
  DASHBOARD_OVERVIEW_COPY,
  REVENUE_MIX_ITEMS,
  FINANCIAL_ENTRIES,
  type FinancialEntry,
} from '../data/mockData';
import { useSearchFilter } from '../hooks/useSearchFilter';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';

export interface ProfitRevenuePageProps {
  readonly className?: string;
}

export const ProfitRevenuePage: React.FC<ProfitRevenuePageProps> = ({ className = '' }) => {
  const getEntryText = useCallback(
    (entry: FinancialEntry) => `${entry.date} ${entry.description} ${entry.stream}`,
    []
  );
  const { query, setQuery, filtered: entries } = useSearchFilter(FINANCIAL_ENTRIES, getEntryText);

  return (
    <DashboardLayout
      searchPlaceholder="Search invoices, streams, or transactions..."
      searchAriaLabel="Search transactions"
      searchValue={query}
      onSearchChange={setQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Profit & Revenue Ledger"
          subtitle="Monthly Philippine Peso (₱) income, operating expenses, and net margin performance."
        />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Gross Revenue
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.grossRevenueFormatted}
            </span>
            <span className="font-body text-body-sm text-primary dark:text-primary tabular-nums">
              78% of ₱4,592,000 goal
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Operating Expenses
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.operatingExpensesFormatted}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Rent, payroll, utilities &amp; stock
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-primary dark:border-primary rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-primary dark:text-primary">
              Net Monthly Profit
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.netProfitFormatted}
            </span>
            <span className="font-body text-body-sm text-primary dark:text-primary tabular-nums">
              44.3% net margin ({DASHBOARD_OVERVIEW_COPY.netProfitDelta})
            </span>
          </article>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          {REVENUE_MIX_ITEMS.map((stream) => (
            <article
              key={stream.id}
              className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs"
            >
              <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                {stream.label}
              </span>
              <span className="font-display text-headline-sm text-on-surface dark:text-on-surface tabular-nums">
                {stream.amountFull}
              </span>
              <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                {stream.shareLabel}
              </span>
            </article>
          ))}
        </section>

        <section className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            Recent Revenue &amp; Expense Entries
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant dark:border-outline-variant">
                  <th className="py-gutter-sm pr-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Date
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Description
                  </th>
                  <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                    Stream
                  </th>
                  <th className="py-gutter-sm pl-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant dark:divide-outline-variant">
                {entries.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-gutter-md pr-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {entry.date}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-md text-on-surface dark:text-on-surface">
                      {entry.description}
                    </td>
                    <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                      {entry.stream}
                    </td>
                    <td
                      className={`py-gutter-md pl-gutter-md font-mono text-mono-md text-right tabular-nums ${
                        entry.isExpense
                          ? 'text-error dark:text-error'
                          : 'text-primary dark:text-primary'
                      }`}
                    >
                      {entry.amountFormatted}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {entries.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant py-gutter-lg text-center">
              No transactions match your search query.
            </p>
          ) : null}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default ProfitRevenuePage;
