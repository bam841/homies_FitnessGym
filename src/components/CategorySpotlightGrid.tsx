import React from 'react';
import { Link } from 'react-router-dom';
import { DASHBOARD_OVERVIEW_COPY, type InventoryCategoryCard } from '../data/mockData';

export interface CategorySpotlightGridProps {
  readonly categories: readonly InventoryCategoryCard[];
}

export const CategorySpotlightGrid: React.FC<CategorySpotlightGridProps> = ({ categories }) => {
  return (
    <section id="categories" className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-headline-sm text-on-surface dark:text-on-surface">
          {DASHBOARD_OVERVIEW_COPY.categoriesTitle}
        </h2>
        <Link
          to="/dashboard/inventory"
          className="font-label text-label-md text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary transition-colors duration-state-change"
        >
          {DASHBOARD_OVERVIEW_COPY.categoriesSeeAll}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
        {categories.map((category) => (
          <article
            key={category.id}
            className="relative overflow-hidden rounded-md border border-outline-variant dark:border-outline-variant bg-surface-container dark:bg-surface-container h-44 flex flex-col justify-end p-gutter-md"
          >
            <img
              src={category.imageSrc}
              alt={category.imageAlt}
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
            <div className="relative z-10 flex items-center justify-between gap-gutter-sm">
              <Link
                to={category.to}
                className="inline-flex items-center bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface dark:text-on-surface hover:border-primary dark:hover:border-primary hover:text-primary dark:hover:text-primary font-label text-label-md px-gutter-md py-gutter-xs rounded transition-colors duration-state-change"
              >
                {category.title}
              </Link>
              <span
                className={`font-mono text-mono-md tabular-nums ${
                  category.badgeTone === 'error'
                    ? 'text-error dark:text-error'
                    : 'text-on-surface dark:text-on-surface'
                }`}
              >
                {category.badgeText}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default CategorySpotlightGrid;
