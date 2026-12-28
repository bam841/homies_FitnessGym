import React from 'react';

export interface RingProgressProps {
  readonly percentage: number;
  readonly centerValue: string;
  readonly centerSublabel?: string;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly className?: string;
}

const CIRCUMFERENCE = 94.2;

export const RingProgress: React.FC<RingProgressProps> = ({
  percentage,
  centerValue,
  centerSublabel,
  size = 'sm',
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, percentage));
  const dashOffset = Number((CIRCUMFERENCE * (1 - clamped / 100)).toFixed(1));

  const sizeClass =
    size === 'lg' ? 'w-24 h-24' : size === 'md' ? 'w-16 h-16' : 'w-11 h-11';
  const strokeWidth = size === 'lg' ? 3 : 3.5;
  const valueClass =
    size === 'lg'
      ? 'font-display text-headline-sm'
      : size === 'md'
        ? 'font-mono text-mono-md'
        : 'font-mono text-label-sm';

  return (
    <div className={`relative ${sizeClass} flex items-center justify-center shrink-0 ${className}`.trim()}>
      <svg className={`${sizeClass} -rotate-90`} viewBox="0 0 36 36" aria-hidden="true">
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          className="text-surface-container-highest dark:text-surface-container-highest"
          strokeWidth={strokeWidth}
        />
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="none"
          stroke="currentColor"
          className="text-primary dark:text-primary"
          strokeWidth={strokeWidth}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className={`${valueClass} text-on-surface dark:text-on-surface tabular-nums`}>
          {centerValue}
        </span>
        {centerSublabel ? (
          <span className="font-body text-body-sm text-on-surface-variant dark:text-on-surface-variant">
            {centerSublabel}
          </span>
        ) : null}
      </div>
    </div>
  );
};

export default RingProgress;
