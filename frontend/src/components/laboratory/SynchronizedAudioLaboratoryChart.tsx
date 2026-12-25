import React, { useState, useMemo, useCallback } from 'react';
import Plot from 'react-plotly.js';
import { RotateCcw } from 'lucide-react';
import type { AudioAnalysisResponse } from '../../services/assessmentApi';

interface SynchronizedAudioLaboratoryChartProps {
  analysis: AudioAnalysisResponse;
  selectedInterval?: [number, number] | null;
  onIntervalSelected?: (interval: [number, number] | null) => void;
  currentTime?: number;
}

/* Custom scientific colorscale aligned with Prosoda Logo Blue → Cyan → Soft Ice */
const PROSODA_SPECTRO_SCALE: [number, string][] = [
  [0.0, '#F1F7FE'],
  [0.2, '#CEE8FD'],
  [0.42, '#7AC5FC'],
  [0.64, '#2E96E8'],
  [0.84, '#1863B8'],
  [1.0, '#103D74'],
];

export const SynchronizedAudioLaboratoryChart: React.FC<SynchronizedAudioLaboratoryChartProps> = ({
  analysis,
  selectedInterval,
  onIntervalSelected,
  currentTime,
}) => {
  const [internalZoomRange, setInternalZoomRange] = useState<[number, number] | null>(null);

  const duration = analysis.duration || 1.0;
  const activeTimeRange = selectedInterval || internalZoomRange;

  const handleRelayout = useCallback(
    (event: any) => {
      const x0 =
        event['xaxis.range[0]'] ??
        event['xaxis2.range[0]'] ??
        event['xaxis3.range[0]'];
      const x1 =
        event['xaxis.range[1]'] ??
        event['xaxis2.range[1]'] ??
        event['xaxis3.range[1]'];

      if (x0 !== undefined && x1 !== undefined) {
        const start = Math.max(0, Math.min(Number(x0), Number(x1)));
        const end = Math.min(duration, Math.max(Number(x0), Number(x1)));
        if (end - start > 0.05) {
          const newRange: [number, number] = [start, end];
          setInternalZoomRange(newRange);
          if (onIntervalSelected) onIntervalSelected(newRange);
        }
      }

      if (
        event['xaxis.autorange'] ||
        event['xaxis2.autorange'] ||
        event['xaxis3.autorange']
      ) {
        setInternalZoomRange(null);
        if (onIntervalSelected) onIntervalSelected(null);
      }
    },
    [duration, onIntervalSelected]
  );

  const handleResetZoom = () => {
    setInternalZoomRange(null);
    if (onIntervalSelected) onIntervalSelected(null);
  };

  const { data, layout } = useMemo(() => {
    const traces: any[] = [];

    // 1. Waveform — Prosoda Cerulean (#1E7AD8)
    traces.push({
      type: 'scatter',
      x: analysis.waveform.time,
      y: analysis.waveform.amplitude,
      mode: 'lines',
      name: 'Waveform',
      line: { color: '#1E7AD8', width: 1.5 },
      fill: 'tozeroy',
      fillcolor: 'rgba(77, 179, 250, 0.14)',
      xaxis: 'x',
      yaxis: 'y',
      hovertemplate: '%{x:.3f}s · %{y:.3f}<extra></extra>',
    });

    // 2. Log-Mel Spectrogram — Luminous Prosoda Blue Scientific Scale
    traces.push({
      type: 'heatmap',
      x: analysis.spectrogram.times,
      y: analysis.spectrogram.frequencies,
      z: analysis.spectrogram.db_matrix,
      colorscale: PROSODA_SPECTRO_SCALE,
      showscale: false,
      xaxis: 'x2',
      yaxis: 'y2',
      hovertemplate: '%{x:.2f}s · %{y:.0f} Hz · %{z:.1f} dB<extra></extra>',
    });

    // 3. Pitch Contour F0 — Crisp Deep Cerulean (#1665BA)
    traces.push({
      type: 'scatter',
      x: analysis.pitch_contour.times,
      y: analysis.pitch_contour.f0_hz,
      mode: 'lines',
      name: 'F0',
      line: { color: '#1665BA', width: 2.3 },
      xaxis: 'x3',
      yaxis: 'y3',
      connectgaps: false,
      hovertemplate: '%{x:.2f}s · %{y:.1f} Hz<extra></extra>',
    });

    // Playhead cursor
    if (currentTime !== undefined && currentTime >= 0) {
      [1, 2, 3].forEach((axisIdx) => {
        traces.push({
          type: 'scatter',
          x: [currentTime, currentTime],
          y: axisIdx === 1 ? [-1.05, 1.05] : axisIdx === 2 ? [0, 8000] : [0, 450],
          mode: 'lines',
          line: { color: '#C24B5B', width: 1.5, dash: 'dot' },
          xaxis: axisIdx === 1 ? 'x' : `x${axisIdx}`,
          yaxis: axisIdx === 1 ? 'y' : `y${axisIdx}`,
          showlegend: false,
          hoverinfo: 'none',
        });
      });
    }

    const shapes: any[] = [];
    if (activeTimeRange) {
      const [start, end] = activeTimeRange;
      shapes.push(
        {
          type: 'rect', xref: 'x', yref: 'y', x0: start, x1: end, y0: -1.05, y1: 1.05,
          fillcolor: 'rgba(30, 122, 216, 0.12)', line: { color: '#1E7AD8', width: 1.4, dash: 'dash' },
        },
        {
          type: 'line', xref: 'x2', yref: 'y2', x0: start, x1: start, y0: 0, y1: 8000,
          line: { color: '#1E293B', width: 1.2, dash: 'dash' },
        },
        {
          type: 'line', xref: 'x2', yref: 'y2', x0: end, x1: end, y0: 0, y1: 8000,
          line: { color: '#1E293B', width: 1.2, dash: 'dash' },
        },
        {
          type: 'rect', xref: 'x3', yref: 'y3', x0: start, x1: end, y0: 0, y1: 450,
          fillcolor: 'rgba(30, 122, 216, 0.12)', line: { color: '#1E7AD8', width: 1.4, dash: 'dash' },
        }
      );
    }

    const currentXRange = activeTimeRange || [0, duration];

    const plotLayout: any = {
      grid: { rows: 3, columns: 1, pattern: 'coupled', roworder: 'top to bottom' },
      shapes,
      paper_bgcolor: '#FFFFFF',
      plot_bgcolor: '#F8FBFF',
      height: 520,
      margin: { t: 24, b: 36, l: 60, r: 20 },
      showlegend: false,
      font: { family: 'Inter, Plus Jakarta Sans, sans-serif', size: 11, color: '#334155' },
      xaxis: { domain: [0, 1], anchor: 'y', range: currentXRange, showticklabels: false, gridcolor: '#EAF1F8', zerolinecolor: '#CBDCEE' },
      yaxis: { domain: [0.71, 1.0], anchor: 'x', range: [-1.05, 1.05], title: { text: 'Amp', font: { size: 10, color: '#64748B' } }, tickfont: { size: 9, color: '#8B9BB2' }, gridcolor: '#EAF1F8', zerolinecolor: '#CBDCEE' },
      xaxis2: { domain: [0, 1], anchor: 'y2', range: currentXRange, showticklabels: false, gridcolor: '#EAF1F8' },
      yaxis2: { domain: [0.36, 0.65], anchor: 'x2', range: [0, 8000], title: { text: 'Mel (Hz)', font: { size: 10, color: '#64748B' } }, tickfont: { size: 9, color: '#8B9BB2' }, tickvals: [0, 1000, 2000, 4000, 8000], ticktext: ['0', '1k', '2k', '4k', '8k'], gridcolor: '#EAF1F8' },
      xaxis3: { domain: [0, 1], anchor: 'y3', range: currentXRange, title: { text: 'Time (s)', font: { size: 10, color: '#64748B' } }, tickfont: { size: 9, color: '#8B9BB2' }, gridcolor: '#EAF1F8', zerolinecolor: '#CBDCEE' },
      yaxis3: { domain: [0.0, 0.3], anchor: 'x3', range: [0, 450], title: { text: 'F0 (Hz)', font: { size: 10, color: '#64748B' } }, tickfont: { size: 9, color: '#8B9BB2' }, tickvals: [0, 100, 200, 300, 400], gridcolor: '#EAF1F8' },
      annotations: [
        { text: '<b>Waveform</b>', x: 0.012, y: 0.99, xref: 'paper', yref: 'paper', showarrow: false, font: { size: 11, color: '#1E293B' }, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.88)' },
        { text: '<b>Mel Spectrogram (64 bands)</b>', x: 0.012, y: 0.64, xref: 'paper', yref: 'paper', showarrow: false, font: { size: 11, color: '#1E293B' }, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.88)' },
        { text: '<b>Pitch Contour (pYIN F0)</b>', x: 0.012, y: 0.29, xref: 'paper', yref: 'paper', showarrow: false, font: { size: 11, color: '#1E293B' }, xanchor: 'left', bgcolor: 'rgba(255,255,255,0.88)' },
      ],
    };

    return { data: traces, layout: plotLayout };
  }, [analysis, activeTimeRange, currentTime, duration]);

  return (
    <div className="ingot-card overflow-hidden">
      <div className="px-4 py-3 border-b border-[#ECF2F8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-[13.5px] font-bold text-[#1E293B]">
            Acoustic Tri-Plot
          </span>
          <span className="text-[11px] text-[#8B9BB2]">Drag to zoom</span>
        </div>

        <div className="flex items-center gap-2">
          {activeTimeRange && (
            <span className="text-[11px] font-mono font-semibold text-[#1E7AD8] bg-[#EDF6FE] px-2.5 py-0.5 rounded-full border border-[#CBE4FC] tabular-nums">
              {activeTimeRange[0].toFixed(2)}s – {activeTimeRange[1].toFixed(2)}s
            </span>
          )}
          <button
            type="button"
            onClick={handleResetZoom}
            className="btn-prosoda-secondary h-[30px] px-2.5 text-[11.5px]"
          >
            <RotateCcw size={12} />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="w-full p-2">
        <Plot
          data={data}
          layout={layout}
          onRelayout={handleRelayout}
          config={{
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['lasso2d', 'hoverClosestCartesian', 'hoverCompareCartesian'],
            displaylogo: false,
          }}
          style={{ width: '100%', height: '520px' }}
        />
      </div>
    </div>
  );
};

export default SynchronizedAudioLaboratoryChart;
