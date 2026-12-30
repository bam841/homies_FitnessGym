import React from 'react';
import type { EquipmentShowcaseItem } from '../data/mockData';
import { StatusPill } from './StatusPill';

export interface EquipmentShowcaseCardProps {
  readonly item: EquipmentShowcaseItem;
}

export const EquipmentShowcaseCard: React.FC<EquipmentShowcaseCardProps> = ({ item }) => {
  return (
    <article className="h-full glass-edge bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-state-change hover:border-primary dark:hover:border-primary">
      <div className="flex flex-col">
        <div className="relative h-52 bg-surface-container dark:bg-surface-container overflow-hidden">
          <img
            src={item.imageSrc}
            alt={item.imageAlt}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-transparent" />
          <div className="absolute top-gutter-md left-gutter-md right-gutter-md flex items-center justify-between gap-gutter-xs">
            <span className="px-gutter-sm py-gutter-xs rounded bg-surface/85 dark:bg-surface/85 border border-outline-variant dark:border-outline-variant font-label text-label-sm uppercase tracking-wider text-on-surface dark:text-on-surface">
              {item.zoneLabel}
            </span>
            <StatusPill label={item.readyLabel} tone="primary" />
          </div>
          <div className="absolute bottom-gutter-sm left-gutter-md">
            <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
              {item.unitCount}
            </span>
          </div>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-sm">
          <h3 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            {item.name}
          </h3>
          <span className="font-mono text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {item.brandSpec}
          </span>
          <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty">
            {item.description}
          </p>
        </div>
      </div>

      <footer className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-outline-variant dark:border-outline-variant flex flex-wrap gap-gutter-xs">
        {item.highlights.map((highlight) => (
          <span
            key={highlight}
            className="px-gutter-sm py-gutter-xs rounded bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant"
          >
            {highlight}
          </span>
        ))}
      </footer>
    </article>
  );
};

export default EquipmentShowcaseCard;
