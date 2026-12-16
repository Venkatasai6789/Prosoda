import React from 'react';
import Plot from 'react-plotly.js';

interface AcousticProfileRadarProps {
  dimensions: Record<string, Record<string, number>>;
  tdBaselines: Record<string, Record<string, number>>;
  patientLabel?: string;
}

export const AcousticProfileRadar: React.FC<AcousticProfileRadarProps> = ({
  dimensions,
  tdBaselines,
  patientLabel = 'Evaluated Patient',
}) => {
  const dimKeys = Object.keys(tdBaselines);

  if (dimKeys.length === 0) {
    return (
      <div className="p-8 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        Acoustic profile unavailable because the required features could not be calculated.
      </div>
    );
  }

  // Create 3 side-by-side polar subplots in Plotly
  const data: any[] = [];

  dimKeys.forEach((dim, idx) => {
    const baseSub = tdBaselines[dim] || {};
    const childSub = dimensions[dim] || {};

    const labels = Object.keys(baseSub);
    const tdVals = labels.map((k) => Number(baseSub[k] || 0));
    const childVals = labels.map((k) => Number(childSub[k] || 0));

    // Close polygons
    const closedLabels = [...labels, labels[0]];
    const closedTdVals = [...tdVals, tdVals[0]];
    const closedChildVals = [...childVals, childVals[0]];

    const polarAxis = idx === 0 ? 'polar' : `polar${idx + 1}`;

    // TD Reference trace (Cyan)
    data.push({
      type: 'scatterpolar',
      r: closedTdVals,
      theta: closedLabels,
      mode: 'lines+markers',
      name: 'Typically Developing Reference (TD)',
      line: { color: '#0EA5E9', width: 2.2 },
      marker: { color: '#0EA5E9', size: 6 },
      fill: 'toself',
      fillcolor: 'rgba(14, 165, 233, 0.14)',
      showlegend: idx === 0,
      subplot: polarAxis,
      hovertemplate: '<b>%{theta}</b><br>TD Baseline: %{r:.2f}σ<extra></extra>',
    } as any);

    // Patient evaluation trace (Orange)
    data.push({
      type: 'scatterpolar',
      r: closedChildVals,
      theta: closedLabels,
      mode: 'lines+markers',
      name: patientLabel,
      line: { color: '#F97316', width: 2.8 },
      marker: { color: '#F97316', size: 7 },
      fill: 'toself',
      fillcolor: 'rgba(249, 115, 22, 0.22)',
      showlegend: idx === 0,
      subplot: polarAxis,
      hovertemplate: `<b>%{theta}</b><br>${patientLabel}: %{r:.2f}σ deviation<extra></extra>`,
    } as any);
  });

  const polarLayoutTemplate = {
    radialaxis: {
      range: [0, 3.5],
      tickfont: { size: 9, color: '#64748B' },
      gridcolor: '#E2E8F0',
      angle: 45,
    },
    angularaxis: {
      tickfont: { size: 10, color: '#1E293B', weight: 'bold' },
      gridcolor: '#E2E8F0',
    },
    bgcolor: '#F8FAFC',
  };

  const layout: any = {
    grid: { rows: 1, columns: 3, pattern: 'independent' },
    polar: {
      ...polarLayoutTemplate,
      domain: { x: [0, 0.31], y: [0, 1] },
    },
    polar2: {
      ...polarLayoutTemplate,
      domain: { x: [0.34, 0.65], y: [0, 1] },
    },
    polar3: {
      ...polarLayoutTemplate,
      domain: { x: [0.68, 1.0], y: [0, 1] },
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    height: 340,
    margin: { t: 40, b: 30, l: 30, r: 30 },
    legend: {
      orientation: 'h',
      x: 0.5,
      y: 1.18,
      xanchor: 'center',
      font: { size: 11, color: '#334155' },
    },
    annotations: dimKeys.map((dim, idx) => ({
      text: `<b>${dim}</b>`,
      showarrow: false,
      x: idx === 0 ? 0.155 : idx === 1 ? 0.495 : 0.84,
      y: 1.05,
      xref: 'paper',
      yref: 'paper',
      font: { size: 12, color: '#0F172A' },
    })),
  };

  return (
    <div className="w-full overflow-x-auto bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2 px-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900">
            Multi-Dimensional Acoustic Profile vs. Typically Developing Reference
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Values indicate mean absolute Z-score deviation from age-matched typically developing norms. Closer to center = normative; outward = acoustic deviation.
          </p>
        </div>
      </div>
      <div className="min-w-[720px]">
        <Plot
          data={data}
          layout={layout}
          config={{ responsive: true, displayModeBar: false }}
          style={{ width: '100%', height: '340px' }}
        />
      </div>
    </div>
  );
};

export default AcousticProfileRadar;
