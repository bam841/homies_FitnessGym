import React from 'react';
import type { InventoryItem } from '../data/mockData';
import type { InventoryFilterMode } from '../hooks/useInventory';
import { StatusPill } from './StatusPill';

export interface InventoryTableProps {
  readonly title: string;
  readonly subtitle?: string;
  readonly items: readonly InventoryItem[];
  readonly filterMode: InventoryFilterMode;
  readonly onFilterChange: (mode: InventoryFilterMode) => void;
  readonly onRestock: (itemId: string) => void;
  readonly showReorderLevel?: boolean;
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  title,
  subtitle,
  items,
  filterMode,
  onFilterChange,
  onRestock,
  showReorderLevel = false,
}) => {
  return (
    <section
      id="inventory"
      className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            {title}
          </h2>
          {subtitle ? (
            <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {subtitle}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-gutter-xs" role="tablist" aria-label="Filter inventory status">
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'all'}
            onClick={() => onFilterChange('all')}
            className={
              filterMode === 'all'
                ? 'px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md'
                : 'px-gutter-md py-gutter-xs rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface font-label text-label-md transition-colors duration-state-change'
            }
          >
            All
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filterMode === 'low'}
            onClick={() => onFilterChange('low')}
            className={
              filterMode === 'low'
                ? 'px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md'
                : 'px-gutter-md py-gutter-xs rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface font-label text-label-md transition-colors duration-state-change'
            }
          >
            Low Stock
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant dark:border-outline-variant">
              <th className="py-gutter-sm pr-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Item
              </th>
              <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Category
              </th>
              <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                In Stock
              </th>
              {showReorderLevel ? (
                <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                  Reorder Level
                </th>
              ) : null}
              <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Unit Cost
              </th>
              <th className="py-gutter-sm px-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Status
              </th>
              <th className="py-gutter-sm pl-gutter-md font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant dark:divide-outline-variant">
            {items.map((item) => {
              const isLow = item.status === 'low';
              return (
                <tr key={item.id}>
                  <td className="py-gutter-md pr-gutter-md font-body text-body-md text-on-surface dark:text-on-surface">
                    {item.name}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                    {item.category}
                  </td>
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface dark:text-on-surface tabular-nums">
                    {item.inStock}
                  </td>
                  {showReorderLevel ? (
                    <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                      {item.reorderLevel}
                    </td>
                  ) : null}
                  <td className="py-gutter-md px-gutter-md font-mono text-mono-md text-on-surface-variant dark:text-on-surface-variant tabular-nums">
                    {item.unitCostFormatted}
                  </td>
                  <td className="py-gutter-md px-gutter-md">
                    <StatusPill
                      label={isLow ? 'Low Stock' : 'In Stock'}
                      tone={isLow ? 'error' : 'primary'}
                    />
                  </td>
                  <td className="py-gutter-md pl-gutter-md text-right">
                    <button
                      type="button"
                      onClick={() => onRestock(item.id)}
                      className={
                        isLow
                          ? 'inline-flex items-center px-gutter-md py-gutter-xs rounded border border-primary dark:border-primary text-primary dark:text-primary hover:bg-primary dark:hover:bg-primary hover:text-on-primary dark:hover:text-on-primary font-label text-label-sm transition-colors duration-state-change'
                          : 'inline-flex items-center px-gutter-md py-gutter-xs rounded border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-sm transition-colors duration-state-change'
                      }
                    >
                      +10 Restock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {items.length === 0 ? (
        <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant py-gutter-lg text-center">
          No inventory items match the current filter.
        </p>
      ) : null}
    </section>
  );
};

export default InventoryTable;
