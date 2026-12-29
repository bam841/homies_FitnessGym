import React from 'react';
import type { ClubMember, SubscriptionOption } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { StatusPill } from './StatusPill';

export interface RenewMemberModalProps {
  readonly member: ClubMember | null;
  readonly options: readonly SubscriptionOption[];
  readonly selectedPlanId: string;
  readonly previewNextExpiry: string;
  readonly onSelectPlan: (planId: string) => void;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const RenewMemberModal: React.FC<RenewMemberModalProps> = ({
  member,
  options,
  selectedPlanId,
  previewNextExpiry,
  onSelectPlan,
  onCancel,
  onConfirm,
}) => {
  if (!member) {
    return null;
  }

  const activeOption =
    options.find((option) => option.id === selectedPlanId) ?? options[options.length - 1];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="renew-modal-title"
      className="fixed inset-0 z-50 bg-surface/85 dark:bg-surface/85 flex items-center justify-center p-gutter-md"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md flex flex-col">
        <div className="px-gutter-lg py-gutter-md border-b border-outline-variant dark:border-outline-variant flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm uppercase tracking-widest text-primary dark:text-primary">
              Renew Membership
            </span>
            <h2
              id="renew-modal-title"
              className="font-headline text-headline-sm text-on-surface dark:text-on-surface"
            >
              Select Subscription for {member.name}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {member.id} · Current plan: {member.plan} ({member.monthlyFeeFormatted})
            </p>
          </div>
          <button
            type="button"
            aria-label="Close renewal dialog"
            onClick={onCancel}
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary transition-colors duration-state-change shrink-0"
          >
            <MaterialIcon name="close" className="text-body-lg" />
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div
            role="radiogroup"
            aria-label="Choose subscription plan"
            className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md"
          >
            {options.map((option) => {
              const isSelected = option.id === selectedPlanId;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => onSelectPlan(option.id)}
                  className={
                    isSelected
                      ? 'text-left bg-surface dark:bg-surface border-2 border-primary dark:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
                      : 'text-left bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
                  }
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs">
                      <div className="flex items-center gap-gutter-xs flex-wrap">
                        <span className="font-headline text-body-lg font-bold text-on-surface dark:text-on-surface">
                          {option.name}
                        </span>
                        {option.popular ? <StatusPill label="Popular" tone="primary" /> : null}
                      </div>
                      <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
                        {option.feeFormatted} · {option.durationLabel}
                      </span>
                    </div>
                    <MaterialIcon
                      name={isSelected ? 'check_circle' : 'radio_button_unchecked'}
                      className={
                        isSelected
                          ? 'text-primary dark:text-primary text-body-lg shrink-0'
                          : 'text-on-surface-variant dark:text-on-surface-variant text-body-lg shrink-0'
                      }
                    />
                  </div>
                  <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Renewal Summary
              </span>
              <span className="font-body text-body-md text-on-surface dark:text-on-surface">
                {activeOption.name} · Active through{' '}
                <span className="font-mono text-primary dark:text-primary tabular-nums">
                  {previewNextExpiry}
                </span>
              </span>
            </div>
            <span className="font-display text-headline-sm text-primary dark:text-primary tabular-nums">
              {activeOption.feeFormatted}
            </span>
          </div>
        </div>

        <div className="px-gutter-lg py-gutter-md border-t border-outline-variant dark:border-outline-variant flex items-center justify-end gap-gutter-md">
          <button
            type="button"
            onClick={onCancel}
            className="px-gutter-md py-gutter-sm rounded border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface font-label text-label-md transition-colors duration-state-change"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-gutter-xs bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-md px-gutter-lg py-gutter-sm rounded transition-colors duration-state-change"
          >
            <MaterialIcon name="autorenew" className="text-body-md" />
            <span>Confirm Renewal</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenewMemberModal;
