import React from 'react';
import { LANDING_COPY } from '../data/mockData';
import { useEquipmentShowcase } from '../hooks/useEquipmentShowcase';
import { MaterialIcon } from './MaterialIcon';
import { EquipmentShowcaseCard } from './EquipmentShowcaseCard';

export interface EquipmentShowcaseSectionProps {
  readonly className?: string;
}

export const EquipmentShowcaseSection: React.FC<EquipmentShowcaseSectionProps> = ({
  className = '',
}) => {
  const { activeCategory, setActiveCategory, tabs, items } = useEquipmentShowcase();

  return (
    <section
      id="equipment"
      className={`bg-surface-container dark:bg-surface-container py-section-lg border-y border-outline-variant dark:border-outline-variant ${className}`.trim()}
    >
      <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
              <MaterialIcon name="diamond" filled className="text-body-sm" />
              <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                {LANDING_COPY.equipmentEyebrow}
              </span>
            </div>
            <h2 className="font-display text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface dark:text-on-surface">
              {LANDING_COPY.equipmentHeading}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty">
              {LANDING_COPY.equipmentSubcopy}
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-gutter-xs"
            role="tablist"
            aria-label="Filter gym equipment by zone"
          >
            {tabs.map((tab) => {
              const isActive = activeCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(tab.key)}
                  className={
                    isActive
                      ? 'px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-md'
                      : 'px-gutter-md py-gutter-xs rounded bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface hover:border-primary dark:hover:border-primary font-label text-label-md transition-colors duration-state-change'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {items.map((item) => (
            <EquipmentShowcaseCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default EquipmentShowcaseSection;
