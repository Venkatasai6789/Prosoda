import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Calendar, TrendingUp } from 'lucide-react';

export interface RiskTrendPoint {
  label: string;
  score: number;
  count: number;
}

interface RiskTrajectoryChartProps {
  data?: RiskTrendPoint[];
}

const CURRENT_YEAR = new Date().getFullYear();

export const RiskTrajectoryChart: React.FC<RiskTrajectoryChartProps> = ({ data = [] }) => {
  return (
    <div className="flex flex-col h-full justify-between">
      {/* Ingot Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
            Risk Probability Trajectory
          </h3>
          <div className="flex items-center gap-1.5 mt-1 text-[11.5px] text-[#5C6F91]">
            <i className="w-2 h-2 rounded-full bg-[#2E96E8] inline-block" />
            <span>Mean calibrated CAS screening score (%)</span>
          </div>
        </div>

        <span className="ingot-filter-pill cursor-default">
          <Calendar size={12} className="text-[#7F93B2]" />
          <span>{CURRENT_YEAR}</span>
        </span>
      </div>

      {/* Smooth Area/Line Trend (Ingot Transaction Value Trend archetype in Sky/Cerulean Blue) */}
      <div className="w-full h-[210px]">
        {data.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-9 h-9 rounded-xl bg-[#EBF5FE] text-[#2E96E8] flex items-center justify-center mb-2">
              <TrendingUp size={16} />
            </div>
            <p className="text-[12.5px] font-semibold text-[#1E293B]">No Scored Evaluations Yet</p>
            <p className="text-[11px] text-[#7F93B2] mt-0.5 max-w-[240px]">
              Average risk scores over time appear automatically after ML inference completes.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={data} margin={{ top: 12, right: 14, left: -22, bottom: 2 }}>
              <defs>
                <linearGradient id="prosodaRiskArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5CBCFC" stopOpacity={0.22} />
                  <stop offset="100%" stopColor="#5CBCFC" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#E9F0F8" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#7F93B2', fontSize: 11, fontWeight: 500 }}
              />
              <YAxis
                domain={[0, 100]}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}%`}
                tick={{ fill: '#7F93B2', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ stroke: '#40A6EA', strokeDasharray: '4 4', strokeWidth: 1.3 }}
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const row = payload[0]?.payload as RiskTrendPoint;
                  return (
                    <div className="bg-white border border-[#DCE7F3] rounded-[12px] px-3.5 py-2.5 shadow-[0_10px_28px_rgba(27,39,77,0.12)] text-[11.5px]">
                      <div className="font-semibold text-[#5C6F91] mb-0.5">{label}</div>
                      <div className="text-[14px] font-bold text-[#1E293B] tabular-nums">
                        {row.score.toFixed(1)}%
                      </div>
                      <div className="text-[10.5px] text-[#7F93B2] mt-0.5">
                        Across {row.count} {row.count === 1 ? 'screening' : 'screenings'}
                      </div>
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#2E96E8"
                strokeWidth={2.4}
                fill="url(#prosodaRiskArea)"
                activeDot={{ r: 5, fill: '#2E96E8', stroke: '#FFFFFF', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default RiskTrajectoryChart;
