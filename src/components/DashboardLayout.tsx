import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BRAND, DASHBOARD_NAV_ITEMS } from '../data/mockData';
import { MaterialIcon } from './MaterialIcon';

export interface DashboardLayoutProps {
  readonly searchPlaceholder: string;
  readonly searchAriaLabel: string;
  readonly searchValue?: string;
  readonly onSearchChange?: (value: string) => void;
  readonly children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  searchPlaceholder,
  searchAriaLabel,
  searchValue = '',
  onSearchChange,
  children,
}) => {
  const location = useLocation();
  const [noticeText, setNoticeText] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface dark:bg-surface text-on-surface dark:text-on-surface">
      <aside className="w-full lg:w-60 shrink-0 bg-surface-container dark:bg-surface-container border-b lg:border-b-0 lg:border-r border-outline-variant dark:border-outline-variant flex flex-col justify-between p-gutter-lg gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-sm">
            <Link to="/" className="inline-flex items-center gap-gutter-sm">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border-4 border-primary dark:border-primary"
                aria-hidden="true"
              />
              <span className="font-display text-headline-sm italic leading-tight tracking-tight text-on-surface dark:text-on-surface uppercase">
                {BRAND.name}
              </span>
            </Link>
          </div>

          <nav
            aria-label="Dashboard navigation"
            className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto lg:overflow-visible"
          >
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const isActive =
                item.to === '/dashboard'
                  ? location.pathname === '/dashboard'
                  : location.pathname.startsWith(item.to);

              return (
                <Link
                  key={item.id}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={
                    isActive
                      ? 'inline-flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded bg-primary dark:bg-primary text-on-primary dark:text-on-primary font-label text-label-lg shrink-0 text-left'
                      : 'inline-flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface hover:bg-surface-container-high dark:hover:bg-surface-container-high font-label text-label-md transition-colors duration-state-change shrink-0 text-left'
                  }
                >
                  <MaterialIcon name={item.icon} filled={isActive} className="text-body-lg" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col pt-gutter-lg border-t border-outline-variant dark:border-outline-variant">
          <Link
            to="/"
            className="inline-flex items-center gap-gutter-md px-gutter-md py-gutter-sm rounded text-on-surface-variant dark:text-on-surface-variant hover:text-error dark:hover:text-error font-label text-label-md transition-colors duration-state-change"
          >
            <MaterialIcon name="logout" className="text-body-lg" />
            <span>Log out</span>
          </Link>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface dark:bg-surface border-b border-outline-variant dark:border-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex-1 min-w-[220px] max-w-xl">
            <label htmlFor="dashboard-search" className="sr-only">
              {searchAriaLabel}
            </label>
            <div className="relative flex items-center">
              <MaterialIcon
                name="search"
                className="text-on-surface-variant dark:text-on-surface-variant text-body-lg absolute left-gutter-md pointer-events-none"
              />
              <input
                id="dashboard-search"
                type="search"
                value={searchValue}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface placeholder:text-on-surface-variant dark:placeholder:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-0"
              />
            </div>
          </div>

          <div className="flex items-center gap-gutter-lg">
            <div className="flex items-center gap-gutter-sm">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() =>
                  setNoticeText((prev) =>
                    prev === '2 low-stock SKUs and 1 scheduled cable maintenance alert.'
                      ? null
                      : '2 low-stock SKUs and 1 scheduled cable maintenance alert.'
                  )
                }
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary hover:border-primary dark:hover:border-primary transition-colors duration-state-change"
              >
                <MaterialIcon name="notifications" className="text-body-lg" />
              </button>
              <button
                type="button"
                aria-label="Messages"
                onClick={() =>
                  setNoticeText((prev) =>
                    prev === 'Front desk: 3 new pass bookings logged today.'
                      ? null
                      : 'Front desk: 3 new pass bookings logged today.'
                  )
                }
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant text-on-surface-variant dark:text-on-surface-variant hover:text-primary dark:hover:text-primary hover:border-primary dark:hover:border-primary transition-colors duration-state-change"
              >
                <MaterialIcon name="chat_bubble_outline" className="text-body-lg" />
              </button>
            </div>

            <div className="flex items-center gap-gutter-sm pl-gutter-md border-l border-outline-variant dark:border-outline-variant">
              <img
                src={BRAND.managerAvatar}
                alt={BRAND.managerName}
                className="w-9 h-9 rounded-full object-cover border border-primary dark:border-primary"
              />
              <div className="flex flex-col">
                <span className="font-label text-label-md text-on-surface dark:text-on-surface">
                  {BRAND.managerName}
                </span>
                <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
                  {BRAND.managerRole}
                </span>
              </div>
            </div>
          </div>
        </header>

        {noticeText ? (
          <div className="bg-surface-container-high dark:bg-surface-container-high border-b border-outline-variant dark:border-outline-variant px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md">
            <span className="font-body text-body-sm text-primary dark:text-primary">
              {noticeText}
            </span>
            <button
              type="button"
              onClick={() => setNoticeText(null)}
              className="font-label text-label-sm text-on-surface-variant dark:text-on-surface-variant hover:text-on-surface dark:hover:text-on-surface"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        <main className="flex-1 p-gutter-lg flex flex-col gap-gutter-lg">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
