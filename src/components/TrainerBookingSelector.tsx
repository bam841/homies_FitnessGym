import React from 'react';
import type {
  PersonalTrainer,
  TrainerPackageKey,
  TrainerPackageOption,
} from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { StatusPill } from './StatusPill';

export interface TrainerBookingSelectorProps {
  readonly children?: React.ReactNode;
  readonly trainerPackages: readonly TrainerPackageOption[];
  readonly trainerPackageKey: TrainerPackageKey;
  readonly onSelectTrainerPackage: (key: TrainerPackageKey) => void;
  readonly trainers: readonly Pick<PersonalTrainer, 'id' | 'name' | 'initials' | 'role' | 'available'>[];
  readonly isLoadingTrainers?: boolean;
  readonly schedulePreview?: boolean;
  readonly selectedTrainerId: string | null;
  readonly onSelectTrainer: (trainerId: string | null) => void;
}

export const TrainerBookingSelector: React.FC<TrainerBookingSelectorProps> = ({
  children,
  trainerPackages,
  trainerPackageKey,
  onSelectTrainerPackage,
  trainers,
  isLoadingTrainers = false,
  schedulePreview = false,
  selectedTrainerId,
  onSelectTrainer,
}) => {
  return (
    <section
      aria-label="Personal trainer booking options"
      className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            Personal Trainer Add-On (Optional)
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Choose a single session or schedule a 12-session package with an available coach.
          </p>
        </div>
        <span className="font-label text-label-sm uppercase text-primary dark:text-primary">
          PT Promo Available
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Choose personal trainer package"
        className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md"
      >
        {trainerPackages.map((pkg) => {
          const isSelected = trainerPackageKey === pkg.key;
          return (
            <button
              key={pkg.key}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectTrainerPackage(pkg.key)}
              className={
                isSelected
                  ? 'min-h-[158px] text-left bg-surface dark:bg-surface border-2 border-primary dark:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
                  : 'min-h-[158px] text-left bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
              }
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs flex-wrap">
                    <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                      {pkg.label}
                    </span>
                    {pkg.badge ? <StatusPill label={pkg.badge} tone="primary" /> : null}
                  </div>
                  <span className="font-display text-headline-sm text-primary dark:text-primary tabular-nums">
                    {pkg.priceFormatted}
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
                {pkg.description}
              </p>
            </button>
          );
        })}
      </div>

      {trainerPackageKey !== 'none' ? (
        <div className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-outline-variant dark:border-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              1. Choose your trainer
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              {schedulePreview ? 'Selecting a trainer reveals sample availability' : 'Selecting a trainer reveals their live synced availability'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {trainers.map((trainer) => {
              const isSelected = selectedTrainerId === trainer.id && trainer.available;
              return (
                <button key={trainer.id} type="button" disabled={!trainer.available} aria-pressed={isSelected}
                  onClick={() => onSelectTrainer(trainer.id)}
                  className={`grid min-h-24 gap-gutter-xs rounded-md border p-gutter-md text-left disabled:opacity-50 ${isSelected ? 'border-2 border-primary bg-surface' : 'border-outline-variant bg-surface-container-high hover:border-primary'}`}>
                  <span className="flex items-center justify-between gap-gutter-xs"><span className="font-label text-body-md font-bold">{trainer.name}</span><MaterialIcon name={isSelected?'check_circle':'radio_button_unchecked'} className={`text-body-md ${isSelected?'text-primary':'text-on-surface-variant'}`} /></span>
                  <span className="text-body-sm text-on-surface-variant">{trainer.role}</span>
                  <span className={`text-label-md ${isSelected?'text-primary':'text-on-surface-variant'}`}>{!trainer.available?'Unavailable':isSelected ? schedulePreview ? 'Showing sample schedule below' : 'Showing synced schedule below' : 'Click to view schedule'}</span>
                </button>
              );
            })}
          </div>
          {trainers.length === 0 && <p role="status" className="text-body-sm text-on-surface-variant">{isLoadingTrainers ? 'Loading coaches…' : 'No coaches are available right now.'}</p>}
        </div>
      ) : null}
      {children}
    </section>
  );
};

export default TrainerBookingSelector;
