export interface InventoryPreviewItem {
  readonly id: string;
  readonly name: string;
  readonly category: string;
  readonly stock: number;
  readonly reorderLevel: number;
  readonly unitCost: number;
}

// Representative local rows matching the current Stitch inventory panel.
export const INVENTORY_PREVIEW: readonly InventoryPreviewItem[] = [
  { id: 'whey', name: 'Whey Isolate 5lb Tubs', category: 'Supplements', stock: 6, reorderLevel: 15, unitCost: 3020 },
  { id: 'towels', name: 'Microfiber Gym Towels', category: 'Locker Supplies', stock: 24, reorderLevel: 40, unitCost: 250 },
  { id: 'chalk', name: 'Lifting Chalk Blocks (Box)', category: 'Accessories', stock: 14, reorderLevel: 10, unitCost: 680 },
  { id: 'sanitizer', name: 'Equipment Sanitizer (5L)', category: 'Sanitation', stock: 8, reorderLevel: 12, unitCost: 540 },
  { id: 'shakers', name: 'Homies Shaker Bottle', category: 'Retail Bar', stock: 32, reorderLevel: 12, unitCost: 190 },
  { id: 'collars', name: 'Olympic Barbell Collars', category: 'Free Weights', stock: 18, reorderLevel: 8, unitCost: 450 },
];
