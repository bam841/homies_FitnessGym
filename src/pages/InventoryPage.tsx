import React from 'react';
import { DASHBOARD_OVERVIEW_COPY } from '../data/mockData';
import { useInventory } from '../hooks/useInventory';
import { DashboardLayout } from '../components/DashboardLayout';
import { PanelHeader } from '../components/PanelHeader';
import { InventoryTable } from '../components/InventoryTable';

export interface InventoryPageProps {
  readonly className?: string;
}

export const InventoryPage: React.FC<InventoryPageProps> = ({ className = '' }) => {
  const {
    filteredItems,
    filterMode,
    setFilterMode,
    searchQuery,
    setSearchQuery,
    restockItem,
    lowStockCount,
    healthyCount,
  } = useInventory(false);

  return (
    <DashboardLayout
      searchPlaceholder="Search SKUs, supplements, or supplies..."
      searchAriaLabel="Search inventory"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`flex flex-col gap-gutter-lg ${className}`.trim()}>
        <PanelHeader
          title="Inventory & Gym Necessities"
          subtitle="Manage supplements, locker supplies, sanitation consumables, and free weights."
        />

        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Total SKUs Tracked
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.totalSkus}
            </span>
            <span className="font-body text-body-sm text-primary dark:text-primary tabular-nums">
              {healthyCount} healthy stock
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Low Stock Alerts
            </span>
            <span className="font-display text-headline-md text-error dark:text-error tabular-nums">
              {lowStockCount}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Reorder recommended today
            </span>
          </article>

          <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant">
              Monthly Restock Spend
            </span>
            <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.restockSpendFormatted}
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant tabular-nums">
              {DASHBOARD_OVERVIEW_COPY.restockBudgetCaption}
            </span>
          </article>
        </section>

        <InventoryTable
          title="Full Supply Ledger"
          items={filteredItems}
          filterMode={filterMode}
          onFilterChange={setFilterMode}
          onRestock={restockItem}
          showReorderLevel
        />
      </div>
    </DashboardLayout>
  );
};

export default InventoryPage;
