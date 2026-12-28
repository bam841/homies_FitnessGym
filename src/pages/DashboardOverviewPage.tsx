import React from 'react';
import { Link } from 'react-router-dom';
import {
  IMAGES,
  DASHBOARD_OVERVIEW_COPY,
  INVENTORY_CATEGORIES,
} from '../data/mockData';
import { useInventory } from '../hooks/useInventory';
import { DashboardLayout } from '../components/DashboardLayout';
import { OverviewKpiRow } from '../components/OverviewKpiRow';
import { CategorySpotlightGrid } from '../components/CategorySpotlightGrid';
import { InventoryTable } from '../components/InventoryTable';
import { OverviewRightRail } from '../components/OverviewRightRail';

export interface DashboardOverviewPageProps {
  readonly className?: string;
}

export const DashboardOverviewPage: React.FC<DashboardOverviewPageProps> = ({
  className = '',
}) => {
  const {
    filteredItems,
    filterMode,
    setFilterMode,
    searchQuery,
    setSearchQuery,
    restockItem,
    healthyCount,
    healthPercent,
    lowStockCount,
  } = useInventory(true);

  const overviewAlertCount = lowStockCount + 2;

  return (
    <DashboardLayout
      searchPlaceholder="Search equipment, supplies, or transactions..."
      searchAriaLabel="Search inventory or transactions"
      searchValue={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className={`grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start ${className}`.trim()}>
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg">
          <section className="relative overflow-hidden rounded-md bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant min-h-[190px] flex items-center p-gutter-xl">
            <img
              src={IMAGES.heroAthlete}
              alt="Homies Fitness Gym main training floor"
              className="absolute inset-0 w-full h-full object-cover object-right opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-surface/20" />
            <div className="relative z-10 max-w-md flex flex-col gap-gutter-md">
              <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                {DASHBOARD_OVERVIEW_COPY.bannerEyebrow}
              </span>
              <h1 className="font-display text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface dark:text-on-surface leading-tight">
                {DASHBOARD_OVERVIEW_COPY.bannerTitlePrefix}
                <span className="text-primary dark:text-primary">
                  {DASHBOARD_OVERVIEW_COPY.bannerTitleHighlight}
                </span>
              </h1>
              <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
                <Link
                  to="/dashboard/inventory"
                  className="shrink-0 inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change hover:bg-on-primary-container dark:hover:bg-on-primary-container"
                >
                  <span>{DASHBOARD_OVERVIEW_COPY.bannerCta}</span>
                </Link>
                <span className="font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                  {overviewAlertCount} {DASHBOARD_OVERVIEW_COPY.bannerAlertSuffix}
                </span>
              </div>
            </div>
          </section>

          <OverviewKpiRow
            healthyCount={healthyCount}
            totalSkus={DASHBOARD_OVERVIEW_COPY.totalSkus}
            healthPercent={healthPercent}
          />

          <CategorySpotlightGrid categories={INVENTORY_CATEGORIES} />

          <InventoryTable
            title={DASHBOARD_OVERVIEW_COPY.inventoryTitle}
            subtitle={DASHBOARD_OVERVIEW_COPY.inventorySubtitle}
            items={filteredItems}
            filterMode={filterMode}
            onFilterChange={setFilterMode}
            onRestock={restockItem}
            showReorderLevel={false}
          />
        </div>

        <OverviewRightRail lowSkuCount={overviewAlertCount} />
      </div>
    </DashboardLayout>
  );
};

export default DashboardOverviewPage;
