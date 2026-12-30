import React from 'react';
import { Link } from 'react-router-dom';
import type { WhyChooseFeature } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';

export interface FeatureCardProps {
  readonly feature: WhyChooseFeature;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({ feature }) => {
  const cardClasses =
    'glass-edge bg-surface dark:bg-surface border border-outline-variant dark:border-outline-variant p-gutter-lg rounded-sm flex flex-col gap-gutter-sm transition-colors duration-state-change hover:border-primary dark:hover:border-primary';

  const content = (
    <>
      <header className="flex flex-col gap-gutter-sm">
        <MaterialIcon name={feature.icon} className="text-primary dark:text-primary text-headline-md" />
        <h3 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
          {feature.title}
        </h3>
      </header>
      <div>
        <p className="font-body text-body-md text-on-surface-variant dark:text-on-surface-variant">
          {feature.description}
        </p>
      </div>
    </>
  );

  if (feature.to) {
    return (
      <Link to={feature.to} className={cardClasses}>
        {content}
      </Link>
    );
  }

  return <article className={cardClasses}>{content}</article>;
};

export default FeatureCard;
