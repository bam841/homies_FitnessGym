import React from 'react';
import {
  DASHBOARD_OVERVIEW_COPY,
  REVENUE_MIX_ITEMS,
  RESTOCK_QUEUE_ITEMS,
} from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { RingProgress } from './RingProgress';

export interface OverviewRightRailProps {
  readonly lowSkuCount: number;
}

export const OverviewRightRail: React.FC<OverviewRightRailProps> = ({ lowSkuCount }) => {
  return (
    <aside className="xl:col-span-4 flex flex-col gap-gutter-lg">
      <section
        aria-label="Club snapshot"
        className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md grid grid-cols-3 gap-gutter-sm text-center"
      >
        <div className="flex flex-col items-center gap-gutter-xs">
          <MaterialIcon name="group" className="text-primary dark:text-primary text-body-lg" />
          <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
            {DASHBOARD_OVERVIEW_COPY.totalMembersFormatted}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Members
          </span>
        </div>
        <div className="flex flex-col items-center gap-gutter-xs border-x border-outline-variant dark:border-outline-variant px-gutter-xs">
          <MaterialIcon name="warning" className="text-primary dark:text-primary text-body-lg" />
          <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
            {lowSkuCount}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Low SKUs
          </span>
        </div>
        <div className="flex flex-col items-center gap-gutter-xs">
          <MaterialIcon
            name="receipt_long"
            className="text-primary dark:text-primary text-body-lg"
          />
          <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
            {DASHBOARD_OVERVIEW_COPY.operatingExpensesShort}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Expenses
          </span>
        </div>
      </section>

      <section
        aria-label="Profit breakdown"
        className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
      >
        <div className="grid grid-cols-3 items-center gap-gutter-sm text-center">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.revenueShort}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Revenue
            </span>
          </div>

          <RingProgress
            percentage={44.3}
            centerValue={DASHBOARD_OVERVIEW_COPY.marginPercent}
            centerSublabel="Margin"
            size="lg"
            className="mx-auto"
          />

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.netProfitShort}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Net Profit
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-gutter-md pt-gutter-sm border-t border-outline-variant dark:border-outline-variant">
          {REVENUE_MIX_ITEMS.map((mix) => (
            <div key={mix.id} className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant truncate">
                {mix.id === 'coaching' ? 'Coaching' : mix.id === 'retail' ? 'Retail Bar' : mix.label}
              </span>
              <div className="w-full h-1.5 bg-surface-container-highest dark:bg-surface-container-highest rounded-full overflow-hidden">
                <div className={`h-full bg-primary dark:bg-primary ${mix.widthClass}`} />
              </div>
              <span className="font-mono text-label-sm text-on-surface dark:text-on-surface tabular-nums">
                {mix.amountShort}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-gutter-md">
        <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col items-center gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
            Equipment Uptime
          </span>
          <RingProgress
            percentage={DASHBOARD_OVERVIEW_COPY.equipmentUptimePct}
            centerValue={`${DASHBOARD_OVERVIEW_COPY.equipmentUptimePct}%`}
            size="md"
          />
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant tabular-nums">
            {DASHBOARD_OVERVIEW_COPY.equipmentUptimeLabel}
          </span>
        </article>

        <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col items-center gap-gutter-sm">
          <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
            Restock Budget
          </span>
          <RingProgress
            percentage={DASHBOARD_OVERVIEW_COPY.restockBudgetPct}
            centerValue={`${DASHBOARD_OVERVIEW_COPY.restockBudgetPct}%`}
            size="md"
          />
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant tabular-nums">
            {DASHBOARD_OVERVIEW_COPY.restockBudgetLabel}
          </span>
        </article>
      </section>

      <section
        id="restock-queue"
        className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
      >
        <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
          {DASHBOARD_OVERVIEW_COPY.restockQueueTitle}
        </h2>

        <div className="flex flex-col gap-gutter-sm">
          {RESTOCK_QUEUE_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded p-gutter-sm flex items-center gap-gutter-md"
            >
              <img
                src={item.imageSrc}
                alt={item.imageAlt}
                className="w-12 h-12 rounded object-cover shrink-0"
              />
              <div className="flex-1 flex flex-col gap-gutter-xs min-w-0">
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-md text-on-surface dark:text-on-surface truncate">
                    {item.name}
                  </span>
                  <span
                    className={`font-mono text-label-sm tabular-nums shrink-0 ${
                      item.isCritical
                        ? 'text-error dark:text-error'
                        : 'text-on-surface-variant dark:text-on-surface-variant'
                    }`}
                  >
                    {item.remainingLabel}
                  </span>
                </div>
                <div className="w-full h-1.5 bg-surface-container-highest dark:bg-surface-container-highest rounded-full overflow-hidden">
                  <div className={`h-full bg-primary dark:bg-primary ${item.widthClass}`} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
};

export default OverviewRightRail;
