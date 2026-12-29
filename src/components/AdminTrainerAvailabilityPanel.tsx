import React from 'react';
import type { PersonalTrainer } from '../data/mockData';
import { StatusPill } from './StatusPill';

export interface AdminTrainerAvailabilityPanelProps {
  readonly trainers: readonly PersonalTrainer[];
  readonly onToggleAvailability: (trainerId: string) => void;
}

export const AdminTrainerAvailabilityPanel: React.FC<AdminTrainerAvailabilityPanelProps> = ({
  trainers,
  onToggleAvailability,
}) => {
  return (
    <section
      aria-label="Personal trainer availability controls"
      className="bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant dark:border-outline-variant pb-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
            Personal Trainers Availability
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            Toggle coaches between Available and Fully Booked to control live booking eligibility.
          </p>
        </div>
        <span className="font-mono text-mono-md text-primary dark:text-primary tabular-nums">
          {trainers.filter((t) => t.available).length} / {trainers.length} Available
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md">
        {trainers.map((trainer) => (
          <article
            key={trainer.id}
            className="bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant rounded-md p-gutter-md flex flex-col justify-between gap-gutter-md"
          >
            <div className="flex items-center gap-gutter-sm">
              <div className="w-11 h-11 rounded-full bg-surface-container dark:bg-surface-container border border-primary dark:border-primary flex items-center justify-center shrink-0">
                <span className="font-display text-label-lg text-primary dark:text-primary">
                  {trainer.initials}
                </span>
              </div>
              <div className="min-w-0 flex flex-col">
                <span className="font-label text-label-md text-on-surface dark:text-on-surface truncate">
                  {trainer.name}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant truncate">
                  {trainer.role}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-outline-variant dark:border-outline-variant">
              <StatusPill
                label={trainer.available ? 'Available' : 'Fully Booked'}
                tone={trainer.available ? 'primary' : 'error'}
              />
              <button
                type="button"
                onClick={() => onToggleAvailability(trainer.id)}
                className={
                  trainer.available
                    ? 'px-gutter-sm py-gutter-xs rounded border border-error dark:border-error text-error dark:text-error hover:bg-error dark:hover:bg-error hover:text-on-error dark:hover:text-on-error font-label text-label-sm transition-colors duration-state-change'
                    : 'px-gutter-sm py-gutter-xs rounded border border-primary dark:border-primary text-primary dark:text-primary hover:bg-primary dark:hover:bg-primary hover:text-on-primary dark:hover:text-on-primary font-label text-label-sm transition-colors duration-state-change'
                }
              >
                {trainer.available ? 'Mark Booked' : 'Set Available'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default AdminTrainerAvailabilityPanel;
