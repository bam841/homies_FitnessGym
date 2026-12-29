import React from 'react';
import { Link } from 'react-router-dom';
import { LANDING_COPY } from '../data/mockData';
import { useBookingsContext } from '../context/BookingsContext';
import { MaterialIcon } from './MaterialIcon';
import { TrainerCard } from './TrainerCard';

export interface TrainersSectionProps {
  readonly className?: string;
}

export const TrainersSection: React.FC<TrainersSectionProps> = ({ className = '' }) => {
  const { trainers } = useBookingsContext();

  return (
    <section
      id="trainers"
      className={`bg-surface dark:bg-surface py-section-lg border-t border-outline-variant dark:border-outline-variant ${className}`.trim()}
    >
      <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
              <MaterialIcon name="diamond" filled className="text-body-sm" />
              <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
                {LANDING_COPY.trainersEyebrow}
              </span>
            </div>
            <h2 className="font-display text-headline-lg-mobile md:text-headline-lg uppercase text-on-surface dark:text-on-surface">
              {LANDING_COPY.trainersHeading}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty">
              {LANDING_COPY.trainersSubcopy}
            </p>
          </div>

          <div className="bg-surface-container dark:bg-surface-container border border-primary dark:border-primary rounded-sm px-gutter-lg py-gutter-md flex flex-wrap items-center gap-gutter-lg shrink-0">
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-on-surface-variant dark:text-on-surface-variant">
                Per Session
              </span>
              <span className="font-display text-headline-sm text-on-surface dark:text-on-surface tabular-nums">
                ₱300
              </span>
            </div>
            <div className="h-8 w-px bg-outline-variant dark:bg-outline-variant" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="font-label text-label-sm uppercase text-primary dark:text-primary">
                PT Promo · 12 Sessions
              </span>
              <span className="font-display text-headline-sm text-primary dark:text-primary tabular-nums">
                ₱2,000
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
          {trainers.map((trainer) => (
            <TrainerCard key={trainer.id} trainer={trainer} />
          ))}
        </div>

        <div className="flex justify-center pt-gutter-xs">
          <Link
            to="/booking"
            className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-lg px-gutter-lg py-gutter-md rounded transition-colors duration-state-change ease-state-change hover:bg-on-primary-container dark:hover:bg-on-primary-container"
          >
            Book a Pass With an Available Trainer
          </Link>
        </div>
      </div>
    </section>
  );
};

export default TrainersSection;
