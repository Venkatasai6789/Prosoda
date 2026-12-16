import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { BarChart2 } from 'lucide-react';
import type { ScreeningTrendPoint } from '../../types/dashboard';

interface ScreeningTrendsProps {
  data?: ScreeningTrendPoint[];
}

interface CustomTickProps {
  x?: number;
  y?: number;
  payload?: {
    value: string;
  };
}

const CustomXAxisTick: React.FC<CustomTickProps> = ({ x = 0, y = 0, payload }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={14}
        textAnchor="middle"
        fill="#9AA4B2"
        fontSize={11}
        fontWeight={500}
        style={{ letterSpacing: '-0.2px' }}
      >
        {payload?.value}
      </text>
    </g>
  );
};

export const ScreeningTrends: React.FC<ScreeningTrendsProps> = ({
  data = [],
}) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'7D' | '30D' | '6M' | '1Y'>('1Y');

  // Filter trends data according to selected timeframe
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
    return Math.max(10, Math.ceil(maxVal * 1.2));
  }, [displayData]);


  return (
    <div className="flex flex-col h-full justify-between">
      {/* Header with Title, Caption, and Controls */}
      <div className="panel-header">
        <div className="panel-title-group">
          <h3 className="panel-title">Clinical Screening Trends</h3>
          <p className="panel-caption">
            Monthly completed pediatric acoustic screenings vs. cases flagged with elevated CAS markers.
          </p>
        </div>

        <div className="trends-controls">
          {/* Period selector */}
          <div className="period-selector" role="group" aria-label="Timeframe selection">
            {(['7D', '30D', '6M', '1Y'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedPeriod(p)}
                className={`period-btn ${selectedPeriod === p ? 'active' : ''}`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Dual series legend */}
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-dot completed" />
              <span>Completed</span>
            </div>
            <div className="legend-item">
              <span className="legend-dot elevated" />
              <span>Elevated Flag</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Responsive Line Chart or Honest Empty State */}
      <div className="chart-container" style={{ width: '100%', height: 215 }}>
        {displayData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
              <BarChart2 size={16} />
            </div>
            <p className="text-xs font-semibold text-slate-700">No Screening Trend Data</p>
            <p className="text-[11px] text-slate-400 mt-0.5 max-w-xs">
              Screening volume and risk trends will automatically appear as assessments are recorded.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={215}>
            <LineChart
              data={displayData}
              margin={{
                top: 10,
                right: 12,
                left: -22,
                bottom: 4,
              }}
            >
              <CartesianGrid
                stroke="#EDF0F4"
                strokeDasharray="0"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={<CustomXAxisTick />}
                interval={0}
              />

              <YAxis
                domain={[0, yMax]}
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: '#9AA4B2',
                  fontSize: 11,
                }}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E6EAF0',
                  borderRadius: '8px',
                  fontSize: '12px',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.05)',
                  padding: '8px 12px',
                }}
                formatter={(value: any, name: any) => [
                  `${value} screenings`,
                  name === 'completed' ? 'Completed' : 'Elevated Flag',
                ]}
                labelStyle={{ fontWeight: 600, color: '#20232B', marginBottom: '2px' }}
              />

              <Line
                type="linear"
                dataKey="completed"
                name="completed"
                stroke="#76A8CE"
                strokeWidth={2}
                isAnimationActive={false}
                dot={{
                  r: 3,
                  fill: '#76A8CE',
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  fill: '#76A8CE',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
              />

              <Line
                type="linear"
                dataKey="elevated"
                name="elevated"
                stroke="#B6A8F4"
                strokeWidth={2}
                isAnimationActive={false}
                dot={{
                  r: 3,
                  fill: '#B6A8F4',
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  fill: '#B6A8F4',
                  stroke: '#FFFFFF',
                  strokeWidth: 2,
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};

export default ScreeningTrends;
