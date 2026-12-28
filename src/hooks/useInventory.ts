import { useState, useMemo, useCallback } from 'react';
import {
  INITIAL_INVENTORY_ITEMS,
  DASHBOARD_OVERVIEW_COPY,
  type InventoryItem,
} from '../data/mockData';

export type InventoryFilterMode = 'all' | 'low';

export interface UseInventoryResult {
  readonly items: readonly InventoryItem[];
  readonly filteredItems: readonly InventoryItem[];
  readonly filterMode: InventoryFilterMode;
  readonly setFilterMode: (mode: InventoryFilterMode) => void;
  readonly searchQuery: string;
  readonly setSearchQuery: (query: string) => void;
  readonly restockItem: (itemId: string, amount?: number) => void;
  readonly lowStockCount: number;
  readonly healthyCount: number;
  readonly healthPercent: number;
}

export function useInventory(overviewOnly = false): UseInventoryResult {
  const [items, setItems] = useState<readonly InventoryItem[]>(INITIAL_INVENTORY_ITEMS);
  const [filterMode, setFilterMode] = useState<InventoryFilterMode>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const restockItem = useCallback((itemId: string, amount = 10) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) {
          return item;
        }
        const nextStock = item.inStock + amount;
        const nextStatus: 'low' | 'ok' =
          nextStock >= Math.max(30, item.reorderLevel) ? 'ok' : item.status;
        return {
          ...item,
          inStock: nextStock,
          status: nextStatus,
        };
      })
    );
  }, []);

  const restockedLowCount = useMemo(() => {
    const initialLow = INITIAL_INVENTORY_ITEMS.filter((item) => item.status === 'low').length;
    const currentLow = items.filter((item) => item.status === 'low').length;
    return Math.max(0, initialLow - currentLow);
  }, [items]);

  const lowStockCount = Math.max(0, DASHBOARD_OVERVIEW_COPY.baseLowAlerts - restockedLowCount);
  const healthyCount = Math.min(
    DASHBOARD_OVERVIEW_COPY.totalSkus,
    DASHBOARD_OVERVIEW_COPY.healthyBaseOffset + restockedLowCount
  );
  const healthPercent = Math.round((healthyCount / DASHBOARD_OVERVIEW_COPY.totalSkus) * 100);

  const filteredItems = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (overviewOnly && !item.showOnOverview) {
        return false;
      }
      if (filterMode === 'low' && item.status !== 'low') {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = `${item.name} ${item.category} ${item.status}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [items, filterMode, searchQuery, overviewOnly]);

  return {
    items,
    filteredItems,
    filterMode,
    setFilterMode,
    searchQuery,
    setSearchQuery,
    restockItem,
    lowStockCount,
    healthyCount,
    healthPercent,
  };
}
