import React from 'react';
import type { EquipmentZone } from '../data/mockData';
import { StatusPill } from './StatusPill';

export interface EquipmentCardProps {
  readonly zone: EquipmentZone;
}

export const EquipmentCard: React.FC<EquipmentCardProps> = ({ zone }) => {
  return (
    <article className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
          {zone.name}
        </span>
        <StatusPill
          label={zone.statusLabel}
          tone={zone.status === 'maintenance' ? 'error' : 'primary'}
        />
      </div>
      <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
        {zone.notes}
      </p>
    </article>
  );
};

export default EquipmentCard;
