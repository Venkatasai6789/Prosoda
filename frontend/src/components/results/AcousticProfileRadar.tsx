import React from 'react';
import Plot from 'react-plotly.js';

interface AcousticProfileRadarProps {
  dimensions: Record<string, Record<string, number>>;
  tdBaselines: Record<string, Record<string, number>>;
  patientLabel?: string;
}

const wrapAxisLabel = (label: string): string => {
  if (label.length <= 12) return label;
  const parts = label.split(/\s+/);
  if (parts.length <= 1) return label;
  const mid = Math.ceil(parts.length / 2);
  return `${parts.slice(0, mid).join(' ')}<br>${parts.slice(mid).join(' ')}`;
};

export const AcousticProfileRadar: React.FC<AcousticProfileRadarProps> = ({
  dimensions,
  tdBaselines,
  patientLabel = 'Patient',
}) => {
  const dimKeys = Object.keys(tdBaselines);

  if (dimKeys.length === 0) {
    return (
      <div className="p-8 text-center text-[#64748B] bg-[#F4F9FE] rounded-xl border border-dashed border-[#CBDCEE]">
        Acoustic profile unavailable.
      </div>
    );
  }

  const data: any[] = [];
  let maxVal = 1.8;
  dimKeys.forEach((dim, idx) => {
    const baseSub = tdBaselines[dim] || {};
    const childSub = dimensions[dim] || {};
    const labels = Object.keys(baseSub);
    const tdVals = labels.map((k) => Number(baseSub[k] || 0));
    const childVals = labels.map((k) => Number(childSub[k] || 0));
    maxVal = Math.max(maxVal, ...tdVals, ...childVals);
    const displayLabels = labels.map(wrapAxisLabel);
    const closedLabels = [...displayLabels, displayLabels[0]];
    const closedTdVals = [...tdVals, tdVals[0]];
    const closedChildVals = [...childVals, childVals[0]];
    const polarAxis = idx === 0 ? 'polar' : `polar${idx + 1}`;

    data.push({
      type: 'scatterpolar',
      r: closedTdVals,
      theta: closedLabels,
      mode: 'lines+markers',
      name: 'TD Reference',
      line: { color: '#8BB3D6', width: 1.8, dash: 'dot' },
      marker: { color: '#8BB3D6', size: 5 },
      fill: 'toself',
      fillcolor: 'rgba(143, 212, 255, 0.14)',
      showlegend: idx === 0,
      subplot: polarAxis,
    });

    data.push({
      type: 'scatterpolar',
      r: closedChildVals,
      theta: closedLabels,
      mode: 'lines+markers',
      name: patientLabel,
      line: { color: '#1E7AD8', width: 2.5 },
      marker: { color: '#1E7AD8', size: 6, line: { color: '#FFFFFF', width: 1.2 } },
      fill: 'toself',
      fillcolor: 'rgba(46, 150, 232, 0.18)',
      showlegend: idx === 0,
      subplot: polarAxis,
    });
  });

  const radialMax = Math.ceil((maxVal + 0.15) * 2) / 2;
  const polarLayoutTemplate = {
    radialaxis: { range: [0, radialMax], dtick: radialMax <= 2.5 ? 0.5 : 1, tickfont: { size: 9, color: '#94A3B8' }, gridcolor: '#E6EFF8', angle: 45 },
    angularaxis: { tickfont: { size: 10, color: '#334155' }, gridcolor: '#E6EFF8', rotation: 90, direction: 'clockwise' },
    bgcolor: '#F8FBFF',
  };

  const layout: any = {
    grid: { rows: 1, columns: 3, pattern: 'independent' },
    polar: { ...polarLayoutTemplate, domain: { x: [0.02, 0.3], y: [0, 1] } },
    polar2: { ...polarLayoutTemplate, domain: { x: [0.36, 0.64], y: [0, 1] } },
    polar3: { ...polarLayoutTemplate, domain: { x: [0.7, 0.98], y: [0, 1] } },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    height: 320,
    margin: { t: 40, b: 30, l: 30, r: 30 },
    legend: { orientation: 'h', x: 0.5, y: 1.15, xanchor: 'center', font: { size: 11, color: '#475569' } },
  };

  return (
    <div className="w-full overflow-x-auto ingot-card p-5">
      <div className="min-w-[720px]">
        <Plot
          data={data}
          layout={layout}
          config={{ responsive: true, displayModeBar: false }}
          style={{ width: '100%', height: '320px' }}
        />
      </div>
    </div>
  );
};

export default AcousticProfileRadar;
