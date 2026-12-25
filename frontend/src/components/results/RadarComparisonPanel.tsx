import React from 'react';
import Plot from 'react-plotly.js';
import IngotHatchedBar from '../ui/IngotHatchedBar';

interface RadarComparisonPanelProps {
  dimensionName: string;
  subgroups: Record<string, number>;
  tdBaselines: Record<string, number>;
  patientLabel?: string;
}

/* Wrap long angular labels so Plotly never clips edges at any viewport width */
const wrapAxisLabel = (label: string): string => {
  if (label.length <= 12) return label;
  const parts = label.split(/\s+/);
  if (parts.length <= 1) return label;
  const mid = Math.ceil(parts.length / 2);
  return `${parts.slice(0, mid).join(' ')}<br>${parts.slice(mid).join(' ')}`;
};

export const RadarComparisonPanel: React.FC<RadarComparisonPanelProps> = ({
  dimensionName,
  subgroups,
  tdBaselines,
  patientLabel = 'Patient',
}) => {
  const featureKeys = Object.keys(tdBaselines);
  const displayKeys = featureKeys.map(wrapAxisLabel);

  const tdValues = featureKeys.map((k) => Number(tdBaselines[k] || 0));
  const patientValues = featureKeys.map((k) => Number(subgroups[k] || 0));

  const closedKeys = [...displayKeys, displayKeys[0]];
  const closedTdValues = [...tdValues, tdValues[0]];
  const closedPatientValues = [...patientValues, patientValues[0]];

  // Compute clean average |Z| deviation badge for card header
  const avgDev =
    patientValues.length > 0
      ? patientValues.reduce((s, v) => s + v, 0) / patientValues.length
      : 0;

  // Dynamic radial ceiling: crisp 0–2σ zoom for typical profiles, auto-expanding for outliers >1.8σ
  const maxVal = Math.max(1.8, ...tdValues, ...patientValues);
  const radialMax = Math.ceil((maxVal + 0.15) * 2) / 2;

  // If fewer than 3 spokes exist, fall back to a comparative bar chart instead of a collapsed 1D polar line
  const canPlotPolygon = featureKeys.length >= 3;

  // Prosoda C2 Logo Blue Spectrum (no dark navy polygon!)
  const radarData: any[] = [
    {
      type: 'scatterpolar',
      r: closedTdValues,
      theta: closedKeys,
      mode: 'lines+markers',
      name: 'TD Ref',
      line: { color: '#8BB3D6', width: 1.8, dash: 'dot' },
      marker: { color: '#8BB3D6', size: 4.5, symbol: 'circle' },
      fill: 'toself',
      fillcolor: 'rgba(143, 212, 255, 0.16)',
      hovertemplate: '<b>%{theta}</b><br>TD Norm: %{r:.2f}σ<extra></extra>',
    },
    {
      type: 'scatterpolar',
      r: closedPatientValues,
      theta: closedKeys,
      mode: 'lines+markers',
      name: patientLabel,
      line: { color: '#1E7AD8', width: 2.5 },
      marker: { color: '#1E7AD8', size: 6, line: { color: '#FFFFFF', width: 1.5 } },
      fill: 'toself',
      fillcolor: 'rgba(46, 150, 232, 0.18)',
      hovertemplate: `<b>%{theta}</b><br>${patientLabel}: %{r:.2f}σ<extra></extra>`,
    },
  ];

  const radarLayout: any = {
    polar: {
      domain: { x: [0.18, 0.82], y: [0.16, 0.84] },
      radialaxis: {
        range: [0, radialMax],
        tickfont: { size: 9, color: '#94A3B8' },
        gridcolor: '#E6EFF8',
        linecolor: '#DCE7F3',
        angle: 45,
        dtick: radialMax <= 2.5 ? 0.5 : radialMax <= 4 ? 1 : Math.ceil(radialMax / 4),
      },
      angularaxis: {
        tickfont: { size: 10, color: '#334155' },
        gridcolor: '#E6EFF8',
        linecolor: '#DCE7F3',
        rotation: 90,
        direction: 'clockwise',
      },
      bgcolor: '#F8FBFF',
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    height: 256,
    margin: { t: 8, b: 8, l: 8, r: 8 },
    showlegend: false,
  };

  return (
    <div className="ingot-card p-5 flex flex-col justify-between min-w-0">
      <div>
        {/* Crisp Minimal Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#ECF2F8] mb-1">
          <div className="min-w-0">
            <h4 className="font-display text-[14.5px] font-bold text-[#1E293B] tracking-[-0.015em] truncate">
              {dimensionName}
            </h4>
          </div>

          <span className="text-[10.5px] font-semibold text-[#1E7AD8] bg-[#EDF6FE] border border-[#CBE4FC] px-2 py-0.5 rounded-full tabular-nums shrink-0">
            {avgDev.toFixed(2)}σ avg
          </span>
        </div>

        {/* Unclipped Luminous Blue Radar Chart (or comparative bars if <3 axes) */}
        {canPlotPolygon ? (
          <div className="w-full flex justify-center">
            <Plot
              data={radarData}
              layout={radarLayout}
              config={{ responsive: true, displayModeBar: false }}
              style={{ width: '100%', height: '256px' }}
            />
          </div>
        ) : (
          <div className="py-6 space-y-4">
            {featureKeys.map((k, idx) => (
              <div key={k} className="space-y-1.5">
                <div className="flex justify-between text-[11px] font-medium text-[#334155]">
                  <span>{k}</span>
                  <span className="tabular-nums text-[#1E7AD8] font-semibold">
                    {patientValues[idx].toFixed(2)}σ vs {tdValues[idx].toFixed(2)}σ TD
                  </span>
                </div>
                <div className="relative h-3 rounded-full bg-[#EDF6FE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1E7AD8]"
                    style={{ width: `${Math.min(100, (patientValues[idx] / radialMax) * 100)}%` }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-[#64748B]"
                    style={{ left: `${Math.min(100, (tdValues[idx] / radialMax) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compact Ingot Hatched Deviation Rows */}
      <div className="pt-3 border-t border-[#ECF2F8] space-y-2.5">
        {featureKeys.map((k) => {
          const pVal = subgroups[k] !== undefined ? Number(subgroups[k]) : 0;
          const tdVal = tdBaselines[k] !== undefined ? Number(tdBaselines[k]) : 0;
          const barPct = Math.min(100, (pVal / 3.5) * 100);

          let badgeCls = 'text-[#127C5E] bg-[#EBF7F2] border-[#C4E7D9]';
          let badgeText = 'Normal';
          let barTone: 'mint' | 'sky' | 'cerulean' | 'navy' = 'mint';
          if (pVal >= 2.0) {
            badgeCls = 'text-[#A63646] bg-[#FDF2F4] border-[#F0CDD3]';
            badgeText = 'High';
            barTone = 'navy';
          } else if (pVal >= 1.0) {
            badgeCls = 'text-[#1665BA] bg-[#EDF6FE] border-[#C6E2FC]';
            badgeText = 'Mild';
            barTone = 'sky';
          }

          return (
            <div key={k} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-medium text-[#334155] truncate" title={k}>
                  {k}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-[#94A3B8] tabular-nums hidden sm:inline">
                    {tdVal.toFixed(1)}σ
                  </span>
                  <span className="font-semibold text-[#1E293B] tabular-nums text-[11.5px]">
                    {pVal.toFixed(2)}σ
                  </span>
                  <span
                    className={`text-[9.5px] font-semibold px-1.5 py-[1px] rounded-full border ${badgeCls}`}
                  >
                    {badgeText}
                  </span>
                </div>
              </div>
              <IngotHatchedBar percentage={barPct} tone={barTone} height={8} showThumb={false} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RadarComparisonPanel;
