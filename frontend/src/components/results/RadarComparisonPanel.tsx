import React from 'react';
import Plot from 'react-plotly.js';

interface RadarComparisonPanelProps {
  dimensionName: string;
  subgroups: Record<string, number>;
  tdBaselines: Record<string, number>;
  patientLabel?: string;
}

export const RadarComparisonPanel: React.FC<RadarComparisonPanelProps> = ({
  dimensionName,
  subgroups,
  tdBaselines,
  patientLabel = 'Evaluated Patient',
}) => {
  const featureKeys = Object.keys(tdBaselines);

  // Prepare plot data
  const tdValues = featureKeys.map((k) => Number(tdBaselines[k] || 0));
  const patientValues = featureKeys.map((k) => Number(subgroups[k] || 0));

  // Closed polygons for radar
  const closedKeys = [...featureKeys, featureKeys[0]];
  const closedTdValues = [...tdValues, tdValues[0]];
  const closedPatientValues = [...patientValues, patientValues[0]];

  const data: any[] = [
    {
      type: 'scatterpolar',
      r: closedTdValues,
      theta: closedKeys,
      mode: 'lines+markers',
      name: 'TD Reference',
      line: { color: '#55A7D5', width: 2 },
      marker: { color: '#55A7D5', size: 5, symbol: 'circle' },
      fill: 'toself',
      fillcolor: 'rgba(85, 167, 213, 0.12)',
      hovertemplate: '<b>%{theta}</b><br>TD Baseline: %{r:.2f}σ<extra></extra>',
    },
    {
      type: 'scatterpolar',
      r: closedPatientValues,
      theta: closedKeys,
      mode: 'lines+markers',
      name: patientLabel,
      line: { color: '#ED8A46', width: 2.5 },
      marker: { color: '#ED8A46', size: 6, symbol: 'diamond' },
      fill: 'toself',
      fillcolor: 'rgba(237, 138, 70, 0.22)',
      hovertemplate: `<b>%{theta}</b><br>${patientLabel}: %{r:.2f}σ<extra></extra>`,
    },
  ];

  const layout: any = {
    polar: {
      radialaxis: {
        range: [0, 3.5],
        tickfont: { size: 9, color: '#64748B' },
        gridcolor: '#E3E9F1',
        zerolinecolor: '#D5DDE8',
        angle: 45,
        dtick: 1,
      },
      angularaxis: {
        tickfont: { size: 10, color: '#172235' },
        gridcolor: '#E3E9F1',
        rotation: 90,
        direction: 'clockwise',
      },
      bgcolor: '#FAFBFD',
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    height: 250,
    margin: { t: 20, b: 20, l: 35, r: 35 },
    showlegend: false, // Legend rendered in panel header to save vertical space
  };

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col justify-between">
      {/* Panel Header */}
      <div>
        <div className="flex items-center justify-between pb-2 border-b border-[#EDF0F4] mb-2">
          <h4 className="text-sm font-bold text-[#172235]">{dimensionName}</h4>

          {/* Micro Legend */}
          <div className="flex items-center gap-3 text-[10.5px]">
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#55A7D5] inline-block rounded-full" />
              <span className="text-slate-500">TD Ref</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-2.5 h-0.5 bg-[#ED8A46] inline-block rounded-full" />
              <span className="font-semibold text-slate-700">Patient</span>
            </div>
          </div>
        </div>

        {/* Polar Radar Chart */}
        <div className="w-full flex justify-center">
          <Plot
            data={data}
            layout={layout}
            config={{ responsive: true, displayModeBar: false }}
            style={{ width: '100%', height: '250px' }}
          />
        </div>
      </div>

      {/* Numerical Interpretation Table (Part 5.5) */}
      <div className="mt-3 pt-3 border-t border-[#EDF0F4]">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-[10.5px] uppercase font-bold text-slate-400 border-b border-slate-100 pb-1">
              <th className="font-medium pb-1">Feature Group</th>
              <th className="font-medium pb-1 text-right">TD Baseline</th>
              <th className="font-medium pb-1 text-right">Patient (|Z|)</th>
              <th className="font-medium pb-1 text-right">Deviance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {featureKeys.map((k) => {
              const pVal = subgroups[k] !== undefined ? Number(subgroups[k]) : 0;
              const tdVal = tdBaselines[k] !== undefined ? Number(tdBaselines[k]) : 0;

              let statusBadge = (
                <span className="text-[10px] font-semibold text-[#25856C] bg-[#ECFDF5] px-1.5 py-0.5 rounded">
                  Normative
                </span>
              );
              if (pVal >= 2.0) {
                statusBadge = (
                  <span className="text-[10px] font-semibold text-[#C94E57] bg-[#FEF2F2] px-1.5 py-0.5 rounded">
                    Marked
                  </span>
                );
              } else if (pVal >= 1.0) {
                statusBadge = (
                  <span className="text-[10px] font-semibold text-[#C58A36] bg-[#FFFBEB] px-1.5 py-0.5 rounded">
                    Mild
                  </span>
                );
              }

              return (
                <tr key={k} className="hover:bg-slate-50/50">
                  <td className="py-1.5 font-medium text-slate-700 truncate max-w-[110px]" title={k}>
                    {k}
                  </td>
                  <td className="py-1.5 font-mono text-slate-400 text-right">
                    {tdVal.toFixed(2)}σ
                  </td>
                  <td className="py-1.5 font-mono font-bold text-slate-900 text-right">
                    {pVal.toFixed(2)}σ
                  </td>
                  <td className="py-1.5 text-right">{statusBadge}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RadarComparisonPanel;
