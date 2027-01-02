export function PortalSkeleton({ label }: { label: string }) {
  return <div role="status" aria-label={label} className="portal-skeleton grid gap-3 py-3">
    <span className="sr-only">{label}</span>
    <span aria-hidden="true" className="h-4 w-2/5 rounded bg-surface-container-highest" />
    <span aria-hidden="true" className="h-10 w-full rounded bg-surface-container-high" />
    <span aria-hidden="true" className="h-10 w-full rounded bg-surface-container-high" />
  </div>;
}
