import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND, LANDING_COPY } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';

export interface LandingHeaderProps {
  readonly mobileMenuOpen: boolean;
  readonly onToggleMobileMenu: () => void;
  readonly onCloseMobileMenu: () => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  mobileMenuOpen,
  onToggleMobileMenu,
  onCloseMobileMenu,
}) => {
  return (
    <header className="relative z-20 border-b border-outline-variant dark:border-outline-variant bg-surface dark:bg-surface">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-lg">
        <nav aria-label="Primary left" className="hidden md:flex items-center gap-gutter-xl">
          {LANDING_COPY.navLeft.map((item, idx) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.to.slice(1)}
                className={`inline-flex items-center gap-gutter-xs font-label text-label-md transition-colors duration-state-change ${
                  idx === 0
                    ? 'text-primary dark:text-primary'
                    : 'text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary'
                }`}
              >
                <span>{item.label}</span>
                {item.hasChevron ? <MaterialIcon name="expand_more" className="text-body-md" /> : null}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
              >
                <span>{item.label}</span>
              </Link>
            )
          )}
        </nav>

        <Link
          to="/"
          className="font-display text-headline-sm italic tracking-tight text-primary dark:text-primary uppercase"
        >
          {BRAND.name}
        </Link>

        <nav aria-label="Primary right" className="hidden md:flex items-center gap-gutter-xl">
          {LANDING_COPY.navRight.map((item) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.to.slice(1)}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
              >
                <span>{item.label}</span>
                {item.hasChevron ? <MaterialIcon name="expand_more" className="text-body-md" /> : null}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className="inline-flex items-center gap-gutter-xs font-label text-label-md text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
              >
                <span>{item.label}</span>
              </Link>
            )
          )}
        </nav>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileMenuOpen}
          onClick={onToggleMobileMenu}
          className="md:hidden inline-flex items-center justify-center p-gutter-xs text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary"
        >
          <MaterialIcon name={mobileMenuOpen ? 'close' : 'menu'} className="text-headline-md" />
        </button>
      </div>

      {mobileMenuOpen ? (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-outline-variant dark:border-outline-variant bg-surface-container dark:bg-surface-container px-gutter-lg py-gutter-md flex flex-col gap-gutter-sm"
        >
          {[...LANDING_COPY.navLeft, ...LANDING_COPY.navRight].map((item) =>
            item.to.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.to.slice(1)}
                onClick={onCloseMobileMenu}
                className="font-label text-label-md text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary py-gutter-xs"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                onClick={onCloseMobileMenu}
                className="font-label text-label-md text-on-surface dark:text-on-surface hover:text-primary dark:hover:text-primary py-gutter-xs"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>
      ) : null}
    </header>
  );
};

export default LandingHeader;
