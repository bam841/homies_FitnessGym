import React from 'react';
import type { TickerItem } from '../data/mockData';

export interface ClubHighlightsTickerProps {
  readonly items: readonly TickerItem[];
  readonly className?: string;
}

const REPEAT_GROUPS = [0, 1, 2] as const;

export const ClubHighlightsTicker: React.FC<ClubHighlightsTickerProps> = ({
  items,
  className = '',
}) => {
  const renderTrack = (trackKey: string, hiddenFromScreenReader: boolean) => (
    <div
      key={trackKey}
      aria-hidden={hiddenFromScreenReader || undefined}
      className="flex shrink-0 items-center gap-gutter-xl pr-gutter-xl"
    >
      {REPEAT_GROUPS.map((groupIdx) =>
        items.map((item) => (
          <div
            key={`${trackKey}-${groupIdx}-${item.id}`}
            className="inline-flex shrink-0 items-center gap-gutter-sm whitespace-nowrap"
          >
            <span aria-hidden="true" className="material-symbols-outlined material-symbol-filled text-body-md">diamond</span>
            <span
              className={`font-headline text-label-lg tracking-wide ${
                item.tabular ? 'tabular-nums' : ''
              }`.trim()}
            >
              {item.label}
            </span>
          </div>
        ))
      )}
    </div>
  );

  return (
    <section
      aria-label="Club highlights"
      className={`group overflow-hidden bg-primary dark:bg-primary text-on-primary dark:text-on-primary py-gutter-md border-y border-primary dark:border-primary ${className}`.trim()}
    >
      <div className="hidden md:flex max-w-7xl mx-auto px-gutter-lg items-center justify-between gap-gutter-md">
        {items.slice(0, 4).map((item) => (
          <div key={item.id} className="inline-flex items-center gap-gutter-sm whitespace-nowrap">
            <span aria-hidden="true" className="material-symbols-outlined material-symbol-filled text-body-md">diamond</span>
            <span className={`font-headline text-label-lg uppercase tracking-wider ${item.tabular ? 'tabular-nums' : ''}`}>{item.label}</span>
          </div>
        ))}
      </div>
      <div className="flex md:hidden w-max animate-ticker-marquee group-hover:[animation-play-state:paused]">
        {renderTrack('track-a', false)}
        {renderTrack('track-b', true)}
      </div>
    </section>
  );
};

export default ClubHighlightsTicker;
