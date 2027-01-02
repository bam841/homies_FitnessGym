import './portal.css';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MaterialIcon } from './MaterialIcon';

export function PortalHeader({ label, children, compact = false }: { label?: string; children?: ReactNode; compact?: boolean }) {
  const { profile } = useAuth();
  return (
    <>
      <a href="#portal-content" className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:rounded focus:bg-primary focus:p-gutter-sm focus:text-on-primary">
        Skip to content
      </a>
      <header className="border-b border-outline-variant bg-surface">
        <div className={`mx-auto flex ${compact ? 'max-w-[1072px]' : 'max-w-7xl'} flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md`}>
          <div className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs">
            <Link to="/" className={`inline-flex items-center gap-gutter-sm font-display text-headline-sm uppercase italic ${compact ? 'text-primary' : 'text-on-surface'} hover:underline`}>
              <span aria-hidden="true" className="size-8 shrink-0 rounded-full border-4 border-primary" />MY FITNESS
            </Link>
            {label && <span className="rounded bg-primary-container px-gutter-xs py-1 font-label text-label-sm text-primary">{label}</span>}
          </div>
          <nav aria-label="Portal navigation" className="flex flex-wrap items-center gap-x-gutter-md gap-y-gutter-xs text-label-md">
            {children}
            {label && profile && <div className="flex items-center gap-gutter-sm border-l border-outline-variant pl-gutter-md">
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border border-primary text-primary"><MaterialIcon name={profile.role==='coach'?'sports':'person'} className="text-body-md" /></span>
              <div><p className="text-label-md">{profile.full_name}</p><p className="text-body-sm text-on-surface-variant">{profile.role==='coach'?'Personal Training':'Member Account'}</p></div>
            </div>}
          </nav>
        </div>
      </header>
    </>
  );
}
