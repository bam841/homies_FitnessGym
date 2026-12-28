import React from 'react';

export interface StatusPillProps {
  readonly label: string;
  readonly tone: 'primary' | 'error';
  readonly uppercase?: boolean;
  readonly className?: string;
}

export const StatusPill: React.FC<StatusPillProps> = ({
  label,
  tone,
  uppercase = false,
  className = '',
}) => {
  const toneClasses =
    tone === 'error'
      ? 'bg-error dark:bg-error text-on-error dark:text-on-error'
      : 'bg-primary-container dark:bg-primary-container text-on-primary-container dark:text-on-primary-container';

  return (
    <span
      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded font-label text-label-sm shrink-0 ${
        uppercase ? 'uppercase tracking-wider' : ''
      } ${toneClasses} ${className}`.trim()}
    >
      {label}
    </span>
  );
};

export default StatusPill;
