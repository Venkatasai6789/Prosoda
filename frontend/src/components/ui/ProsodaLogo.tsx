import React, { useId } from 'react';

interface ProsodaLogoProps {
  size?: number;
  variant?: 'color' | 'navy' | 'white';
  showWordmark?: boolean;
  subtitle?: string;
  className?: string;
}

export const ProsodaLogo: React.FC<ProsodaLogoProps> = ({
  size = 36,
  variant = 'color',
  showWordmark = true,
  subtitle = 'Clinical Speech Screening',
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const tileGradId = `prosoda-tile-${uid}`;
  const sheenGradId = `prosoda-sheen-${uid}`;

  const renderMark = () => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      role="img"
      aria-label="Prosoda logo mark"
      className="shrink-0"
    >
      {variant === 'color' && (
        <defs>
          <linearGradient id={tileGradId} x1="6" y1="6" x2="94" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E7AD8" />
            <stop offset="52%" stopColor="#4DB3FA" />
            <stop offset="100%" stopColor="#8FD4FF" />
          </linearGradient>
          <linearGradient id={sheenGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>
      )}
      <rect
        x="4"
        y="4"
        width="92"
        height="92"
        rx="26"
        fill={variant === 'color' ? `url(#${tileGradId})` : variant === 'navy' ? '#1B274D' : '#FFFFFF'}
      />
      {variant === 'color' && (
        <rect x="4" y="4" width="92" height="92" rx="26" fill={`url(#${sheenGradId})`} />
      )}
      <rect
        x="23.5"
        y="23.5"
        width="16.5"
        height="53"
        rx="8.25"
        fill={variant === 'white' ? '#1B274D' : '#FFFFFF'}
      />
      <path
        d="M35.5 23.5H57C70.6 23.5 79.5 31.8 79.5 43.3C79.5 54.8 70.6 62.6 57.5 62.6H51.5C48.5 62.6 46.5 59.6 47.6 56.9L50.8 49.4C51.6 47.5 53.4 46.3 55.5 46.3H56.5C61 46.3 63.5 44.5 63.5 42.3C63.5 40 61 38.3 56.5 38.3H35.5V23.5Z"
        fill={variant === 'white' ? '#1B274D' : '#FFFFFF'}
      />
      <circle
        cx="52.5"
        cy="70.5"
        r="6"
        fill={variant === 'color' ? '#E3F4FF' : variant === 'navy' ? '#5CBCFC' : '#2E96E8'}
      />
    </svg>
  );

  if (!showWordmark) {
    return <span className={`inline-flex items-center ${className}`}>{renderMark()}</span>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {renderMark()}
      <div className="flex flex-col leading-none">
        <span
          className="font-display text-[19px] font-extrabold tracking-[-0.03em] text-[#1E293B]"
        >
          Prosoda
        </span>
        {subtitle && (
          <span className="text-[10.5px] font-medium text-[#5C6F91] tracking-[0.01em] mt-1">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default ProsodaLogo;
