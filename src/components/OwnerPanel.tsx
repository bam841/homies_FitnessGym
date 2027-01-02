import type { ReactNode } from 'react';

export const ownerInput = 'w-full min-w-0 rounded border-outline-variant bg-surface px-gutter-sm py-gutter-sm focus:border-primary focus:ring-primary';
export const ownerAction = 'w-fit rounded bg-primary px-gutter-md py-gutter-sm font-label text-label-md text-on-primary hover:bg-on-primary-container disabled:opacity-50';
export const ownerSecondary = 'w-fit rounded border border-outline px-gutter-md py-gutter-sm font-label text-label-md hover:border-primary hover:text-primary disabled:opacity-50';

export function OwnerPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid min-w-0 content-start gap-gutter-md rounded-md border border-outline-variant bg-surface-container p-gutter-lg">
      <h2 className="font-headline text-headline-sm">{title}</h2>
      {children}
    </section>
  );
}

export function OwnerMetric({ label, value, note, accent = false }: { label: string; value: ReactNode; note?: ReactNode; accent?: boolean }) {
  return (
    <div className={`grid content-start gap-gutter-xs rounded-md border bg-surface-container p-gutter-lg ${accent ? 'border-primary' : 'border-outline-variant'}`}>
      <dt className="font-label text-label-md text-on-surface-variant">{label}</dt>
      <dd className="break-words font-display text-headline-md tabular-nums text-on-surface">{value}</dd>
      {note && <p className="text-body-sm text-on-surface-variant">{note}</p>}
    </div>
  );
}
