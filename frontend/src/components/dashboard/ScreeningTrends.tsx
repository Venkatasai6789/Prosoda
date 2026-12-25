import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart2, Calendar, ChevronDown } from 'lucide-react';
import type { ScreeningTrendPoint } from '../../types/dashboard';

interface ScreeningTrendsProps {
  data?: ScreeningTrendPoint[];
}

export const ScreeningTrends: React.FC<ScreeningTrendsProps> = ({ data = [] }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7D' | '30D' | '6M' | '1Y'>('1Y');
  const [menuOpen, setMenuOpen] = useState(false);

  const periodLabels: Record<typeof selectedPeriod, string> = {
    '1Y': 'Monthly',
    '6M': 'Last 6 mo',
    '30D': 'Last 4 mo',
    '7D': 'Latest',
  };

  const displayData = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    switch (selectedPeriod) {
      case '6M':
        return data.slice(-6);
      case '30D':
        return data.slice(-4);
      case '7D':
        return data.slice(-2);
      case '1Y':
      default:
        return data;
    }
  }, [data, selectedPeriod]);

  const yMax = React.useMemo(() => {
    if (!displayData || displayData.length === 0) return 10;
    const maxVal = Math.max(...displayData.map((d) => Math.max(d.completed, d.elevated)), 5);
    return Math.max(8, Math.ceil(maxVal * 1.25));
  }, [displayData]);

  return (
    <div className="flex flex-col h-full justify-between">
      {/* Ingot Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
            12-Month Screening Comparison
          </h3>
          <div className="flex items-center gap-4 mt-1.5 text-[11.5px] font-medium text-[#5C6F91]">
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-[2.5px] bg-[#1E7AD8] inline-block" />
              Completed Screenings
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-[2.5px] bg-[#94A6C4] inline-block" />
              Elevated CAS Flag
            </span>
          </div>
        </div>

        {/* Ingot Calendar Filter Pill */}
        <div className="relative">
          <button
            type="button"
            className="ingot-filter-pill"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-label="Select screening timeframe"
          >
            <Calendar size={12} className="text-[#7F93B2]" />
            <span>{periodLabels[selectedPeriod]}</span>
            <ChevronDown size={12} className="text-[#7F93B2]" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-36 bg-white border border-[#E2EAF4] rounded-[11px] shadow-[0_10px_28px_rgba(27,39,77,0.12)] p-1 z-30">
              {(['1Y', '6M', '30D', '7D'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    setSelectedPeriod(p);
                    setMenuOpen(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-[7px] text-[12px] font-medium transition-colors cursor-pointer ${
                    selectedPeriod === p
                      ? 'bg-[#EBF5FE] text-[#1E293B] font-semibold'
                      : 'text-[#5C6F91] hover:bg-[#F4F8FD] hover:text-[#1E293B]'
                  }`}
                >
                  {periodLabels[p]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Smooth Dual Comparison Chart (Ingot archetype, Mind Bridge Blue) */}
      <div className="w-full h-[220px]">
        {displayData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-10 h-10 rounded-xl bg-[#EBF5FE] text-[#2E96E8] flex items-center justify-center mb-2">
              <BarChart2 size={18} />
            </div>
            <p className="text-[12.5px] font-semibold text-[#1E293B]">No Screening Trend Data</p>
            <p className="text-[11px] text-[#7F93B2] mt-0.5 max-w-xs">
              Completed volume and elevated flag trends will populate automatically as assessments are recorded.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={displayData} margin={{ top: 10, right: 14, left: -24, bottom: 2 }}>
              <defs>
                <linearGradient id="prosodaAreaCompleted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5CBCFC" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#5CBCFC" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E9F0F8" strokeDasharray="0" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7F93B2', fontSize: 11, fontWeight: 500 }}
              />
              <YAxis
                domain={[0, yMax]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7F93B2', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ stroke: '#2E96E8', strokeDasharray: '4 4', strokeWidth: 1.3 }}
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const completed = payload.find((p) => p.dataKey === 'completed')?.value ?? 0;
                  const elevated = payload.find((p) => p.dataKey === 'elevated')?.value ?? 0;
                  return (
                    <div className="bg-white border border-[#DCE7F3] rounded-[12px] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(27,39,77,0.12)] text-[11.5px] min-w-[152px]">
                      <div className="font-semibold text-[#5C6F91] mb-1.5">{label}</div>
                      <div className="flex items-center justify-between gap-3 text-[#1E293B] font-bold tabular-nums">
                        <span className="font-medium text-[#5C6F91] inline-flex items-center gap-1.5">
                          <i className="w-2 h-2 rounded-[2px] bg-[#1E7AD8]" /> Completed
                        </span>
                        <span>{String(completed)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-[#1E293B] font-semibold tabular-nums mt-1">
                        <span className="font-medium text-[#5C6F91] inline-flex items-center gap-1.5">
                          <i className="w-2 h-2 rounded-[2px] bg-[#94A6C4]" /> Elevated
                        </span>
                        <span>{String(elevated)}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="elevated"
                stroke="#9FB0C9"
                strokeWidth={1.8}
                fill="none"
                dot={displayData.length === 1 ? { r: 4, fill: '#9FB0C9', stroke: '#FFFFFF', strokeWidth: 2 } : false}
                activeDot={{ r: 4.5, fill: '#9FB0C9', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
              <Area
                type="monotone"
                dataKey="completed"
                stroke="#2E96E8"
                strokeWidth={2.4}
                fill="url(#prosodaAreaCompleted)"
                dot={displayData.length === 1 ? { r: 5, fill: '#2E96E8', stroke: '#FFFFFF', strokeWidth: 2 } : false}
                activeDot={{ r: 5, fill: '#2E96E8', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ScreeningTrends;
