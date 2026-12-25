import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Calendar, ChevronDown, Activity } from 'lucide-react';
import type { ScreeningTrendPoint } from '../../types/dashboard';

interface CohortBalanceChartProps {
  data?: ScreeningTrendPoint[];
}

export const CohortBalanceChart: React.FC<CohortBalanceChartProps> = ({ data = [] }) => {
  const [granularity, setGranularity] = useState<'All' | 'Recent'>('All');

  const chartData = React.useMemo(() => {
    const src = granularity === 'Recent' ? data.slice(-6) : data;
    return src.map((d) => ({
      month: d.month,
      cleared: d.completed,
      flaggedNeg: -Math.abs(d.elevated),
      flagged: d.elevated,
    }));
  }, [data, granularity]);

  const maxAbs = React.useMemo(() => {
    if (chartData.length === 0) return 10;
    const peak = Math.max(
      ...chartData.map((d) => Math.max(d.cleared, d.flagged)),
      4
    );
    return Math.ceil(peak * 1.25);
  }, [chartData]);

  return (
    <div className="flex flex-col h-full justify-between">
      {/* Ingot Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
            Completed vs. Flagged Balance
          </h3>
          <div className="flex items-center gap-3 mt-1 text-[11.5px] text-[#5C6F91]">
            <span>Intake outcomes</span>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-[2.5px] bg-[#1E7AD8] inline-block" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="w-2 h-2 rounded-[2.5px] bg-[#7AC5FC] inline-block" />
              Flagged
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGranularity(granularity === 'All' ? 'Recent' : 'All')}
          className="ingot-filter-pill"
          aria-label="Toggle balance range"
        >
          <Calendar size={12} className="text-[#7F93B2]" />
          <span>{granularity === 'All' ? 'Full' : 'Recent'}</span>
          <ChevronDown size={12} className="text-[#7F93B2]" />
        </button>
      </div>

      {/* Diverging Rounded Pill Bars (Ingot Daily Cash Flow archetype in Mind Bridge Blue) */}
      <div className="w-full h-[210px]">
        {chartData.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-9 h-9 rounded-xl bg-[#EBF5FE] text-[#2E96E8] flex items-center justify-center mb-2">
              <Activity size={16} />
            </div>
            <p className="text-[12.5px] font-semibold text-[#1E293B]">No Cohort Balance Yet</p>
            <p className="text-[11px] text-[#7F93B2] mt-0.5 max-w-[240px]">
              Diverging completed and flagged counts will populate once screenings are logged.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={210}>
            <BarChart
              data={chartData}
              stackOffset="sign"
              margin={{ top: 10, right: 12, left: -24, bottom: 2 }}
              barSize={10}
            >
              <defs>
                <linearGradient id="prosodaDivUp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1E7AD8" />
                  <stop offset="100%" stopColor="#8FD4FF" />
                </linearGradient>
                <linearGradient id="prosodaDivDown" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#BCE4FF" />
                  <stop offset="100%" stopColor="#4DB3FA" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E9F0F8" vertical={false} />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7F93B2', fontSize: 11, fontWeight: 500 }}
              />
              <YAxis
                domain={[-maxAbs, maxAbs]}
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fill: '#7F93B2', fontSize: 11 }}
              />
              <ReferenceLine y={0} stroke="#CDD9E8" strokeWidth={1} />
              <Tooltip
                cursor={{ stroke: '#2E96E8', strokeDasharray: '4 4', strokeWidth: 1.2, fill: 'rgba(92,188,252,0.06)' }}
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const row = payload[0]?.payload as { cleared: number; flagged: number };
                  return (
                    <div className="bg-white border border-[#DCE7F3] rounded-[12px] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(27,39,77,0.12)] text-[11.5px]">
                      <div className="font-semibold text-[#5C6F91] mb-1">{label}</div>
                      <div className="flex items-center justify-between gap-4 text-[#1E293B] font-semibold tabular-nums">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#5C6F91]">
                          <i className="w-2 h-2 rounded-[2px] bg-[#1E7AD8]" /> Completed
                        </span>
                        <span>{row.cleared}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-[#1E293B] font-semibold tabular-nums mt-0.5">
                        <span className="inline-flex items-center gap-1.5 font-medium text-[#5C6F91]">
                          <i className="w-2 h-2 rounded-[2px] bg-[#7AC5FC]" /> Flagged
                        </span>
                        <span>{row.flagged}</span>
                      </div>
                    </div>
                  );
                }}
              />
              <Bar dataKey="cleared" stackId="balance" fill="url(#prosodaDivUp)" radius={[5, 5, 2, 2]} />
              <Bar dataKey="flaggedNeg" stackId="balance" fill="url(#prosodaDivDown)" radius={[5, 5, 2, 2]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default CohortBalanceChart;
