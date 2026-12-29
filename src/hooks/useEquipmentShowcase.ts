import { useState, useMemo } from 'react';
import {
  EQUIPMENT_SHOWCASE_ITEMS,
  type EquipmentShowcaseCategory,
  type EquipmentShowcaseItem,
} from '../data/mockData';

export interface EquipmentCategoryTab {
  readonly key: EquipmentShowcaseCategory;
  readonly label: string;
}

export const EQUIPMENT_CATEGORY_TABS: readonly EquipmentCategoryTab[] = [
  { key: 'all', label: 'All Zones' },
  { key: 'strength', label: 'Strength' },
  { key: 'cardio', label: 'Cardio' },
  { key: 'turf', label: 'Turf & Functional' },
  { key: 'recovery', label: 'Recovery & Bar' },
];

export interface UseEquipmentShowcaseResult {
  readonly activeCategory: EquipmentShowcaseCategory;
  readonly setActiveCategory: (category: EquipmentShowcaseCategory) => void;
  readonly tabs: readonly EquipmentCategoryTab[];
  readonly items: readonly EquipmentShowcaseItem[];
}

export function useEquipmentShowcase(): UseEquipmentShowcaseResult {
  const [activeCategory, setActiveCategory] = useState<EquipmentShowcaseCategory>('all');

  const items = useMemo(() => {
    if (activeCategory === 'all') {
      return EQUIPMENT_SHOWCASE_ITEMS;
    }
    return EQUIPMENT_SHOWCASE_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  return {
    activeCategory,
    setActiveCategory,
    tabs: EQUIPMENT_CATEGORY_TABS,
    items,
  };
}
