import React from 'react';

export interface MaterialIconProps {
  readonly name: string;
  readonly filled?: boolean;
  readonly className?: string;
}

export const MaterialIcon: React.FC<MaterialIconProps> = ({
  name,
  filled = false,
  className = '',
}) => {
  return (
    <span
      className={`material-symbols-outlined ${filled ? 'material-symbol-filled' : ''} ${className}`.trim()}
      aria-hidden="true"
    >
      {name}
    </span>
  );
};

export default MaterialIcon;
