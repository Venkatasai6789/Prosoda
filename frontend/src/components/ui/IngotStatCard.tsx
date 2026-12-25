import React from 'react';
import { MoreVertical } from 'lucide-react';

export type IngotTone = 'navy' | 'cerulean' | 'sky' | 'mint' | 'rose' | 'slate';

interface IngotStatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  icon?: React.ReactNode;
  ratio?: number;
  tone?: IngotTone;
  trendPrefix?: string;
  trendPrefixClass?: 'positive' | 'info' | 'muted' | 'danger';
  footerText?: string;
  onMenuClick?: () => void;
  tickCount?: number;
  className?: string;
}

/* Unified Prosoda Logo Blue Shades (no harsh dark navy blocks) */
const TONE_HEX: Record<IngotTone, string> = {
  navy: '#1E7AD8',
  cerulean: '#339CF0',
  sky: '#5CBCFC',
  mint: '#169B75',
  rose: '#C24B5B',
  slate: '#8B9BB2',
};

const TREND_COLOR: Record<NonNullable<IngotStatCardProps['trendPrefixClass']>, string> = {
  positive: 'text-[#127C5E]',
  info: 'text-[#1E7AD8]',
  muted: 'text-[#64748B]',
  danger: 'text-[#A63646]',
};

export const IngotStatCard: React.FC<IngotStatCardProps> = ({
  label,
  value,
  unit,
  icon,
  ratio = 0.5,
  tone = 'cerulean',
  trendPrefix,
  trendPrefixClass = 'positive',
  footerText,
  onMenuClick,
  tickCount = 40,
  className = '',
}) => {
  const clampedRatio = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  const filledTicks = clampedRatio > 0 ? Math.max(2, Math.round(tickCount * clampedRatio)) : 0;
  const baseColor = TONE_HEX[tone];

  return (
    <div
      className={`ingot-card ingot-card-interactive p-[18px] flex flex-col justify-between min-w-0 ${className}`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {icon && <span className="text-[#8B9BB2] shrink-0 flex items-center">{icon}</span>}
            <span className="text-[12.5px] font-medium text-[#64748B] truncate">{label}</span>
          </div>
          {onMenuClick ? (
            <button
              type="button"
              onClick={onMenuClick}
              className="p-1 -mr-1 rounded-md text-[#9BB0C9] hover:text-[#1E293B] hover:bg-[#F4F9FE] transition-colors cursor-pointer"
              aria-label={`${label} options`}
            >
              <MoreVertical size={14} strokeWidth={1.8} />
            </button>
          ) : (
            <span className="p-1 -mr-1 text-[#C0CFE0]" aria-hidden="true">
              <MoreVertical size={14} strokeWidth={1.8} />
            </span>
          )}
        </div>

        <div className="flex items-baseline gap-1.5 mb-3.5">
          <span className="font-display text-[29px] font-bold leading-none tracking-[-0.03em] text-[#1E293B] tabular-nums">
            {value}
          </span>
          {unit && <span className="text-[12px] font-medium text-[#8B9BB2]">{unit}</span>}
        </div>

        <div className="flex items-center gap-[2.5px] h-[11px] mb-3" aria-hidden="true">
          {Array.from({ length: tickCount }).map((_, idx) => {
            const isFilled = idx < filledTicks;
            const opacity = isFilled
              ? 0.48 + 0.52 * (idx / Math.max(1, filledTicks))
              : 1;
            return (
              <span
                key={idx}
                className="flex-1 h-full rounded-[2px] transition-all duration-300"
                style={{
                  backgroundColor: isFilled ? baseColor : '#EAF1F8',
                  opacity,
                }}
              />
            );
          })}
        </div>
      </div>

      {(trendPrefix || footerText) && (
        <div className="text-[11.5px] text-[#64748B] font-medium truncate">
          {trendPrefix && (
            <span className={`font-semibold mr-1 ${TREND_COLOR[trendPrefixClass]}`}>
              {trendPrefix}
            </span>
          )}
          {footerText && <span>{footerText}</span>}
        </div>
      )}
    </div>
  );
};

export default IngotStatCard;
