import React from 'react';

export type HatchedBarTone = 'navy' | 'cerulean' | 'sky' | 'mint' | 'rose';

interface IngotHatchedBarProps {
  label?: string;
  valueLabel?: string;
  percentage: number;
  tone?: HatchedBarTone;
  height?: number;
  showThumb?: boolean;
  className?: string;
}

/* Luminous Prosoda Logo Blue Ramp (zero harsh dark navy bars) */
const GRADIENT_MAP: Record<HatchedBarTone, { fill: string; thumb: string }> = {
  navy: {
    fill: 'linear-gradient(90deg, #1E7AD8 0%, #48AEF9 100%)',
    thumb: '#1E7AD8',
  },
  cerulean: {
    fill: 'linear-gradient(90deg, #329CF0 0%, #74C6FE 100%)',
    thumb: '#329CF0',
  },
  sky: {
    fill: 'linear-gradient(90deg, #5CBCFC 0%, #A3DCFF 100%)',
    thumb: '#4DB3FA',
  },
  mint: {
    fill: 'linear-gradient(90deg, #169B75 0%, #48C59F 100%)',
    thumb: '#169B75',
  },
  rose: {
    fill: 'linear-gradient(90deg, #C24B5B 0%, #DB7A87 100%)',
    thumb: '#C24B5B',
  },
};

export const IngotHatchedBar: React.FC<IngotHatchedBarProps> = ({
  label,
  valueLabel,
  percentage,
  tone = 'cerulean',
  height = 20,
  showThumb = true,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percentage) ? percentage : 0));
  const palette = GRADIENT_MAP[tone];

  return (
    <div className={`w-full ${className}`}>
      {(label || valueLabel) && (
        <div className="flex items-center justify-between gap-2 mb-1.5 text-[12.5px]">
          <span className="text-[#475569] font-medium truncate">{label}</span>
          <span className="text-[#1E293B] font-bold tabular-nums shrink-0">{valueLabel}</span>
        </div>
      )}
      <div
        className="relative w-full rounded-[8px] ingot-hatched-track"
        style={{ height }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        aria-label={label || 'Progress'}
      >
        {clamped > 0 && (
          <div
            className="relative h-full rounded-[8px] transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(clamped, 4)}%`,
              background: palette.fill,
            }}
          >
            {showThumb && (
              <span
                className="absolute -right-[5px] -top-[3px] w-[10px] rounded-[5px] bg-white shadow-[0_2px_6px_rgba(30,41,59,0.18)] flex items-center justify-center"
                style={{ height: height + 6 }}
                aria-hidden="true"
              >
                <span
                  className="w-[3.5px] rounded-[2px]"
                  style={{
                    height: Math.max(8, height - 4),
                    backgroundColor: palette.thumb,
                  }}
                />
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default IngotHatchedBar;
