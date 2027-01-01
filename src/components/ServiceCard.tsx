import React from 'react';
import { Link } from 'react-router-dom';
import type { ServiceProgram } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';

export interface ServiceCardProps {
  readonly program: ServiceProgram;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({ program }) => {
  if (program.featured) {
    return (
      <article className="h-full bg-primary dark:bg-primary text-on-primary dark:text-on-primary p-gutter-xl rounded-sm flex flex-col justify-between gap-gutter-lg">
        <header className="flex flex-col gap-gutter-md">
          <MaterialIcon name={program.icon} className="text-on-primary dark:text-on-primary text-headline-md" />
          <h3 className="font-headline text-headline-sm text-on-primary dark:text-on-primary">
            {program.title}
          </h3>
        </header>
        <div>
          <p className="font-body text-body-md text-on-primary dark:text-on-primary text-pretty">
            {program.description}
          </p>
        </div>
        <footer className="pt-gutter-sm">
          <Link
            to={program.to}
            className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-primary dark:text-on-primary uppercase tracking-wider hover:opacity-80 transition-opacity duration-state-change"
          >
            <span>{program.ctaLabel}</span>
            <MaterialIcon name="north_east" className="text-body-md" />
          </Link>
        </footer>
      </article>
    );
  }

  return (
    <article className="h-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant p-gutter-xl rounded-sm flex flex-col justify-between gap-gutter-lg transition-colors duration-state-change hover:border-primary dark:hover:border-primary">
      <header className="flex flex-col gap-gutter-md">
        <MaterialIcon name={program.icon} className="text-primary dark:text-primary text-headline-md" />
        <h3 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
          {program.title}
        </h3>
      </header>
      <div>
        <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant text-pretty">
          {program.description}
        </p>
      </div>
      <footer className="pt-gutter-sm">
        <Link
          to={program.to}
          className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface uppercase tracking-wider hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
        >
          <span>{program.ctaLabel}</span>
          <MaterialIcon name="north_east" className="text-body-md" />
        </Link>
      </footer>
    </article>
  );
};

export default ServiceCard;
