import React from 'react';
import type { MembershipPlan, RateCategory } from '../data/mockData';
import { formatPeso, getPlanPrice } from '../hooks/useMembershipBooking';
import { MaterialIcon } from './MaterialIcon';
import { StatusPill } from './StatusPill';

export interface PlanSelectionCardProps {
  readonly plan: MembershipPlan;
  readonly rateCategory: RateCategory;
  readonly isSelected: boolean;
  readonly onSelect: (key: MembershipPlan['key']) => void;
}

export const PlanSelectionCard: React.FC<PlanSelectionCardProps> = ({
  plan,
  rateCategory,
  isSelected,
  onSelect,
}) => {
  const activePriceFormatted = formatPeso(getPlanPrice(plan, rateCategory));

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={() => onSelect(plan.key)}
      className={
        isSelected
          ? 'text-left bg-surface-container dark:bg-surface-container border-2 border-primary dark:border-primary rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change'
          : 'text-left bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md transition-colors duration-state-change'
      }
    >
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-sm">
          {plan.bestValue ? (
            <StatusPill label={plan.eyebrow} tone="primary" uppercase />
          ) : plan.badgeNote ? (
            <StatusPill label={plan.badgeNote} tone="warning" uppercase />
          ) : (
            <span className="font-label text-label-sm uppercase tracking-wider text-on-surface-variant dark:text-on-surface-variant">
              {plan.eyebrow}
            </span>
          )}
          <MaterialIcon
            name={isSelected ? 'check_circle' : 'radio_button_unchecked'}
            className={
              isSelected
                ? 'text-primary dark:text-primary text-body-lg'
                : 'text-on-surface-variant dark:text-on-surface-variant text-body-lg'
            }
          />
        </div>
        <div className="flex items-baseline gap-gutter-xs">
          <span className="font-display text-headline-md text-on-surface dark:text-on-surface tabular-nums">
            {activePriceFormatted}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {plan.unitLabel}
          </span>
        </div>
        <span className="font-headline text-body-lg font-bold text-on-surface dark:text-on-surface">
          {plan.label}
        </span>
        <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
          {plan.description}
        </p>
      </div>
      <span
        className={`font-label text-label-sm ${
          plan.bestValue
            ? 'text-primary dark:text-primary'
            : 'text-on-surface-variant dark:text-on-surface-variant'
        }`}
      >
        {plan.footnote}
      </span>
    </button>
  );
};

export default PlanSelectionCard;
