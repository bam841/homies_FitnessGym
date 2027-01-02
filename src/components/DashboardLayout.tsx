import React, { useState } from 'react';
import './portal.css';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DASHBOARD_NAV_ITEMS } from '../data/mockData';
import { SignOutButton } from './SignOutButton';
import { MaterialIcon } from './MaterialIcon';

export interface DashboardLayoutProps {
  readonly searchPlaceholder?: string;
  readonly searchAriaLabel?: string;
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
  const { profile } = useAuth();
  const [navigationSearch, setNavigationSearch] = useState('');
  const [utilityPanel, setUtilityPanel] = useState<'notifications' | 'messages' | null>(null);
  const navigationItems = location.pathname === '/admin'
    ? DASHBOARD_NAV_ITEMS.filter(item => !['/admin/bookings', '/admin/trainers', '/admin/check-ins'].includes(item.to))
    : DASHBOARD_NAV_ITEMS;


  return (
    <div className="portal-ui min-h-screen flex flex-col lg:flex-row bg-surface dark:bg-surface text-on-surface dark:text-on-surface">
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:rounded focus:bg-primary focus:p-gutter-sm focus:text-on-primary">
        Skip to content
      </a>
      <aside className="w-full lg:w-60 shrink-0 bg-surface-container dark:bg-surface-container border-b lg:border-b-0 lg:border-r border-outline-variant dark:border-outline-variant flex flex-col justify-between p-gutter-lg gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between gap-gutter-sm">
            <Link to="/" className="inline-flex items-center gap-gutter-sm">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border-4 border-primary dark:border-primary"
                aria-hidden="true"
              />
              <span className="font-display text-headline-sm italic leading-tight tracking-tight text-on-surface dark:text-on-surface uppercase">
                MY FITNESS
              </span>
            </Link>
          </div>

          <nav
            aria-label="Dashboard navigation"
            className="flex gap-gutter-xs overflow-x-auto pb-gutter-xs lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navigationItems.map((item) => {
              const isActive =
                item.to === '/admin'
                  ? location.pathname === '/admin'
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

        <div className="border-t border-outline-variant pt-gutter-md">
          <SignOutButton />
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="dashboard-topbar min-h-[72px] bg-surface dark:bg-surface border-b border-outline-variant dark:border-outline-variant px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          {<div className="relative min-w-0 flex-[1_1_14rem] max-w-xl">
              <label htmlFor="dashboard-search" className="sr-only">
                {searchAriaLabel ?? 'Search dashboard pages'}
              </label>
              <div className="relative flex items-center">
                <MaterialIcon
                  name="search"
                  className="text-on-surface-variant dark:text-on-surface-variant text-body-lg absolute left-gutter-md pointer-events-none"
                />
                <input
                  id="dashboard-search"
                  type="search"
                  name="search"
                  value={onSearchChange ? searchValue : navigationSearch}
                  onChange={(event) => (onSearchChange ?? setNavigationSearch)(event.target.value)}
                  placeholder={searchPlaceholder ?? 'Search dashboard pages…'}
                  className="w-full bg-surface-container dark:bg-surface-container border border-outline-variant dark:border-outline-variant rounded pl-10 pr-gutter-md py-gutter-sm font-body text-body-md text-on-surface dark:text-on-surface placeholder:text-on-surface-variant dark:placeholder:text-on-surface-variant focus:border-primary dark:focus:border-primary focus:ring-primary"
                />
              </div>
              {!onSearchChange && navigationSearch && <nav aria-label="Search results" className="absolute inset-x-0 top-full z-30 mt-1 grid rounded border border-outline-variant bg-surface-container p-gutter-sm shadow-xl">
                {DASHBOARD_NAV_ITEMS.filter(item=>item.label.toLowerCase().includes(navigationSearch.toLowerCase())).map(item=><Link key={item.id} to={item.to} onClick={()=>setNavigationSearch('')} className="rounded px-gutter-md py-gutter-sm hover:bg-primary hover:text-on-primary">{item.label}</Link>)}
                {!DASHBOARD_NAV_ITEMS.some(item=>item.label.toLowerCase().includes(navigationSearch.toLowerCase())) && <p role="status" className="p-gutter-sm">No matching pages.</p>}
              </nav>}
          </div>}
          <div className="ml-auto flex min-w-0 items-center gap-gutter-sm">
            <div className="relative hidden items-center gap-gutter-sm sm:flex">
              {(['notifications', 'messages'] as const).map(kind => <button key={kind} type="button" aria-label={kind === 'notifications' ? 'Notifications' : 'Messages'} aria-expanded={utilityPanel === kind}
                onClick={() => setUtilityPanel(current => current === kind ? null : kind)} className="grid size-9 place-items-center rounded-full border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary">
                <MaterialIcon name={kind === 'notifications' ? 'notifications' : 'chat_bubble_outline'} />
              </button>)}
              {utilityPanel && <div role="status" className="absolute right-0 top-full z-30 mt-2 w-56 rounded border border-outline-variant bg-surface-container p-gutter-md text-body-sm shadow-xl">
                {utilityPanel === 'notifications' ? 'No new notifications' : 'No new messages'}
              </div>}
            </div>
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-primary text-primary" aria-hidden="true">
              <MaterialIcon name="person" />
            </span>
            <div className="min-w-0">
              <p className="break-words font-label text-label-md">{profile?.full_name}</p>
              <p className="text-body-sm text-on-surface-variant">Club Manager</p>
            </div>
          </div>
        </header>
        <main id="dashboard-content" tabIndex={-1} className="flex w-full min-w-0 flex-1 flex-col gap-gutter-lg p-gutter-lg">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
