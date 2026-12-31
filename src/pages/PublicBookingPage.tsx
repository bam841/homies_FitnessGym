import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../data/mockData';
import { PassRequestPanel } from '../components/PassRequestPanel';
import { TrainingBookingPanel } from '../components/TrainingBookingPanel';
import { MaterialIcon } from '../components/MaterialIcon';

export interface PublicBookingPageProps {
  readonly className?: string;
}

export const PublicBookingPage: React.FC<PublicBookingPageProps> = ({ className = '' }) => {
  return (
    <div
      className={`min-h-screen flex flex-col bg-surface dark:bg-surface text-on-surface dark:text-on-surface ${className}`.trim()}
    >
      <header className="border-b border-outline-variant dark:border-outline-variant bg-surface dark:bg-surface">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md">
          <Link to="/" className="inline-flex items-center gap-gutter-sm">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full border-4 border-primary dark:border-primary"
              aria-hidden="true"
            />
            <span className="font-display text-headline-sm italic tracking-tight text-primary dark:text-primary uppercase">
              {BRAND.name}
            </span>
          </Link>

          <div className="flex items-center gap-gutter-sm">
            <Link
              to="/#trainers"
              className="hidden sm:inline-flex items-center gap-gutter-xs text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm transition-colors duration-state-change"
            >
              Meet Trainers
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-gutter-xs bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface dark:text-on-surface hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change"
            >
              <MaterialIcon name="arrow_back" className="text-body-md" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="inline-flex items-center gap-gutter-xs text-primary dark:text-primary">
            <MaterialIcon name="diamond" filled className="text-body-sm" />
            <span className="font-label text-label-sm uppercase tracking-widest text-on-surface-variant dark:text-on-surface-variant">
              Homies Gym Rate · Open Daily 6AM – 10PM
            </span>
          </div>
          <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-on-surface">
            Book Your Gym Pass &amp; Trainer
          </h1>
          <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant max-w-2xl">
            Choose a daily or monthly gym pass, or reserve personal training. Pay the gym owner in person.
          </p>
        </div>
        <PassRequestPanel />
        <TrainingBookingPanel />
      </main>

      <footer className="bg-surface-container dark:bg-surface-container border-t border-outline-variant dark:border-outline-variant py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col md:flex-row items-center justify-between gap-gutter-md">
          <Link
            to="/"
            className="font-display text-headline-sm italic font-black tracking-tight text-primary dark:text-primary uppercase"
          >
            {BRAND.name}
          </Link>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.footerSchedule}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {BRAND.copyright}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default PublicBookingPage;
