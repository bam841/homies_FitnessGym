export interface EquipmentPreviewItem {
  readonly id: string;
  readonly name: string;
  readonly zone: string;
  readonly units: number;
  readonly note: string;
  readonly maintenanceNote: string;
  readonly status: 'operational' | 'maintenance';
}

export const EQUIPMENT_PREVIEW: readonly EquipmentPreviewItem[] = [
  { id: 'power-racks', name: 'Olympic Power Racks', zone: 'Strength Zone', units: 8, note: 'J-cups & safety arms inspected; platforms clear.', maintenanceNote: 'Platform and safety arm inspection underway.', status: 'operational' },
  { id: 'free-weights', name: 'Dumbbells & Free Weights', zone: 'Free Weights', units: 48, note: 'Handles, collars & calibrated plates checked.', maintenanceNote: 'Weight rack and plate inspection underway.', status: 'operational' },
  { id: 'air-bikes', name: 'Assault Air Bikes', zone: 'Conditioning', units: 6, note: 'Chain tension & console batteries verified.', maintenanceNote: 'Fan belt & console calibration underway.', status: 'operational' },
  { id: 'cable-3', name: 'Cable Crossover #3', zone: 'Hypertrophy', units: 1, note: 'Pulley cable & weight stack verified.', maintenanceNote: 'Pulley cable replacement scheduled for Dec 29.', status: 'maintenance' },
  { id: 'rowers', name: 'Concept2 Rowers', zone: 'Conditioning', units: 5, note: 'Flywheel dampers & PM5 monitors calibrated.', maintenanceNote: 'Flywheel damper & handle strap servicing.', status: 'operational' },
  { id: 'leg-press', name: 'Leg Press & Hack Squat', zone: 'Strength Zone', units: 3, note: 'Linear bearings lubricated Dec 24.', maintenanceNote: 'Guide rod & safety catch servicing.', status: 'operational' },
  { id: 'turf-sled', name: 'Turf & Sled Track', zone: 'Functional Turf', units: 2, note: 'Prowler sled runners & turf seams cleared.', maintenanceNote: 'Turf seam adhesive & track resurfacing.', status: 'operational' },
];
