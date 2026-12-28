import React from 'react';
import { DASHBOARD_OVERVIEW_COPY } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { RingProgress } from './RingProgress';

export interface OverviewKpiRowProps {
  readonly healthyCount: number;
  readonly totalSkus: number;
  readonly healthPercent: number;
}

export const OverviewKpiRow: React.FC<OverviewKpiRowProps> = ({
  healthyCount,
  totalSkus,
  healthPercent,
}) => {
  return (
    <section
      id="profit"
      aria-label="Key performance metrics"
      className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch"
    >
      <article className="h-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary-container dark:bg-primary-container text-primary dark:text-primary">
              <MaterialIcon name="trending_up" className="text-body-lg" />
            </span>
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Net Profit
            </span>
          </div>
          <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
            {DASHBOARD_OVERVIEW_COPY.netProfitDelta}
          </span>
        </div>
        <div className="flex items-end justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.netProfitFormatted}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {DASHBOARD_OVERVIEW_COPY.netProfitSublabel}
            </span>
          </div>
          <svg
            className="w-16 h-8 text-primary dark:text-primary shrink-0"
            viewBox="0 0 64 32"
            fill="none"
            aria-hidden="true"
          >
            <polyline
              points="2,26 16,20 28,22 40,10 52,13 62,4"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </article>

      <article className="h-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-highest dark:bg-surface-container-highest text-primary dark:text-primary">
              <MaterialIcon name="account_balance_wallet" className="text-body-lg" />
            </span>
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Gross Revenue
            </span>
          </div>
        </div>
        <div className="flex items-end justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.grossRevenueFormatted}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {DASHBOARD_OVERVIEW_COPY.grossRevenueGoal}
            </span>
          </div>
          <RingProgress
            percentage={DASHBOARD_OVERVIEW_COPY.grossRevenuePct}
            centerValue={`${DASHBOARD_OVERVIEW_COPY.grossRevenuePct}%`}
            size="sm"
          />
        </div>
      </article>

      <article className="h-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-highest dark:bg-surface-container-highest text-primary dark:text-primary">
              <MaterialIcon name="inventory" className="text-body-lg" />
            </span>
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Stock Health
            </span>
          </div>
        </div>
        <div className="flex items-end justify-between gap-gutter-sm">
          <div className="flex flex-col">
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {healthyCount} / {totalSkus}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              SKUs in stock
            </span>
          </div>
          <RingProgress percentage={healthPercent} centerValue={`${healthPercent}%`} size="sm" />
        </div>
      </article>
    </section>
  );
};

export default OverviewKpiRow;
