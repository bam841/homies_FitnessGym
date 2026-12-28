import React from 'react';
import { Link } from 'react-router-dom';
import { MaterialIcon } from './MaterialIcon';

export interface PanelHeaderProps {
  readonly title: string;
  readonly subtitle: string;
  readonly showBackLink?: boolean;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({
  title,
  subtitle,
  showBackLink = true,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-display text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-on-surface">
          {title}
        </h1>
        <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant">
          {subtitle}
        </p>
      </div>
      {showBackLink ? (
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-gutter-xs bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface dark:text-on-surface hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-sm rounded transition-colors duration-state-change"
        >
          <MaterialIcon name="arrow_back" className="text-body-md" />
          <span>Back to Overview</span>
        </Link>
      ) : null}
    </div>
  );
};

export default PanelHeader;
