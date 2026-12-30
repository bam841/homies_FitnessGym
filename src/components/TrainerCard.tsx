import React from 'react';
import { Link } from 'react-router-dom';
import type { PersonalTrainer } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';
import { StatusPill } from './StatusPill';

export interface TrainerCardProps {
  readonly trainer: PersonalTrainer;
}

export const TrainerCard: React.FC<TrainerCardProps> = ({ trainer }) => {
  return (
    <article className="h-full glass-edge bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded-sm overflow-hidden flex flex-col justify-between transition-colors duration-state-change hover:border-primary dark:hover:border-primary">
      <div className="p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-xs">
          <StatusPill
            label={trainer.available ? 'Available' : 'Fully Booked'}
            tone={trainer.available ? 'primary' : 'error'}
            uppercase
          />
          <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant font-mono text-label-sm text-on-surface-variant dark:text-on-surface-variant tabular-nums">
            {trainer.yearsExperience}
          </span>
        </div>

        <div className="flex items-center gap-gutter-md pt-gutter-xs">
          <div className="w-14 h-14 rounded-md bg-surface dark:bg-surface border border-primary dark:border-primary flex items-center justify-center shrink-0">
            <span className="font-display text-headline-sm text-primary dark:text-primary tracking-tight">
              {trainer.initials}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs min-w-0">
            <h3 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
              {trainer.name}
            </h3>
            <span className="font-label text-label-sm uppercase tracking-wider text-primary dark:text-primary">
              {trainer.role}
            </span>
          </div>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant text-pretty">
          {trainer.tagline}
        </p>

        <div className="flex flex-wrap gap-gutter-xs pt-gutter-xs">
          {trainer.specialties.slice(0, 3).map((specialty) => (
            <span
              key={specialty}
              className="px-gutter-sm py-gutter-xs rounded bg-surface-container-high dark:bg-surface-container-high border border-outline-variant dark:border-outline-variant font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant"
            >
              {specialty}
            </span>
          ))}
        </div>
      </div>

      <footer className="px-gutter-lg pb-gutter-lg pt-gutter-md border-t border-outline-variant dark:border-outline-variant flex items-center justify-between gap-gutter-sm">
        <Link
          to={`/trainers/${trainer.id}`}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface uppercase tracking-wider hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
        >
          <span>View Profile</span>
          <MaterialIcon name="north_east" className="text-body-md" />
        </Link>

        {trainer.available ? (
          <Link
            to={`/booking?trainer=${trainer.id}&pt=single`}
            className="inline-flex items-center justify-center bg-primary dark:bg-primary text-on-primary dark:text-on-primary hover:bg-on-primary-container dark:hover:bg-on-primary-container font-label text-label-sm px-gutter-md py-gutter-xs rounded transition-colors duration-state-change"
          >
            Book Coach
          </Link>
        ) : (
          <span className="inline-flex items-center justify-center bg-surface-container-high dark:bg-surface-container-high text-on-surface-variant dark:text-on-surface-variant font-label text-label-sm px-gutter-md py-gutter-xs rounded opacity-60 cursor-not-allowed">
            Unavailable
          </span>
        )}
      </footer>
    </article>
  );
};

export default TrainerCard;
