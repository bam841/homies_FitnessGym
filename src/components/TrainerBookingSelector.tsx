import React from 'react';
import { Link } from 'react-router-dom';
import type {
  PersonalTrainer,
  TrainerPackageKey,
  TrainerPackageOption,
} from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { StatusPill } from './StatusPill';

export interface TrainerBookingSelectorProps {
  readonly trainerPackages: readonly TrainerPackageOption[];
  readonly trainerPackageKey: TrainerPackageKey;
  readonly onSelectTrainerPackage: (key: TrainerPackageKey) => void;
  readonly trainers: readonly Pick<PersonalTrainer, 'id' | 'name' | 'initials' | 'role' | 'available'>[];
  readonly selectedTrainerId: string | null;
  readonly onSelectTrainer: (trainerId: string | null) => void;
}

export const TrainerBookingSelector: React.FC<TrainerBookingSelectorProps> = ({
  trainerPackages,
  trainerPackageKey,
  onSelectTrainerPackage,
  trainers,
  selectedTrainerId,
  onSelectTrainer,
}) => {
  return (
    <section
      aria-label="Personal trainer booking options"
      className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            Personal Trainer Add-On (Optional)
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Choose an available coach for ₱300 per session or ₱2,000 for 12 sessions.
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
                  ? 'text-left bg-surface dark:bg-surface border-2 border-primary dark:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
                  : 'text-left bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-md flex flex-col justify-between gap-gutter-sm transition-colors duration-state-change'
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
        <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-outline-variant dark:border-outline-variant">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-md text-on-surface dark:text-on-surface">
              Select an Available Trainer
            </span>
            <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
              Unavailable coaches cannot be booked until slots reopen
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {trainers.map((trainer) => {
              const isSelected = selectedTrainerId === trainer.id && trainer.available;
              return (
                <div
                  key={trainer.id}
                  className={
                    !trainer.available
                      ? 'bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex items-center gap-gutter-md opacity-55'
                      : isSelected
                        ? 'bg-surface dark:bg-surface border-2 border-primary dark:border-primary rounded-md p-gutter-md flex items-center gap-gutter-md transition-colors duration-state-change'
                        : 'bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant hover:border-primary dark:hover:border-primary rounded-md p-gutter-md flex items-center gap-gutter-md transition-colors duration-state-change'
                  }
                >
                  <div className="w-14 h-14 rounded-md bg-surface-container dark:bg-surface-container border border-primary dark:border-primary flex items-center justify-center shrink-0">
                    <span className="font-display text-headline-sm text-primary dark:text-primary">
                      {trainer.initials}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-headline text-body-lg font-bold text-on-surface dark:text-on-surface truncate">
                        {trainer.name}
                      </span>
                      <StatusPill
                        label={trainer.available ? 'Available' : 'Unavailable'}
                        tone={trainer.available ? 'primary' : 'error'}
                      />
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant truncate">
                      {trainer.role}
                    </span>
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-xs">
                      <Link
                        to={`/trainers/${trainer.id}`}
                        className="font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary underline"
                      >
                        View background
                      </Link>
                      <button
                        type="button"
                        disabled={!trainer.available}
                        onClick={() => onSelectTrainer(trainer.id)}
                        className={
                          !trainer.available
                            ? 'px-gutter-sm py-gutter-xs rounded bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant font-label text-label-sm cursor-not-allowed'
                            : isSelected
                              ? 'px-gutter-md py-gutter-xs rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-sm'
                              : 'px-gutter-md py-gutter-xs rounded border border-primary dark:border-primary text-primary dark:text-primary hover:bg-primary dark:hover:bg-primary hover:text-on-primary dark:hover:text-on-primary font-label text-label-sm transition-colors duration-state-change'
                        }
                      >
                        {!trainer.available ? 'Booked' : isSelected ? 'Selected' : 'Select Coach'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default TrainerBookingSelector;
