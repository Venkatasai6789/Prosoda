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

export const SynchronizedAudioLaboratoryChart: React.FC<SynchronizedAudioLaboratoryChartProps> = ({
  analysis,
  selectedInterval,
  onIntervalSelected,
  currentTime,
}) => {
  const [internalZoomRange, setInternalZoomRange] = useState<[number, number] | null>(null);

  const duration = analysis.duration || 1.0;
  const activeTimeRange = selectedInterval || internalZoomRange;

  // Handle Box Selection / Relayout Zoom
  const handleRelayout = useCallback(
    (event: any) => {
      // Check if user zoomed or selected a box range on any x-axis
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
          if (onIntervalSelected) {
            onIntervalSelected(newRange);
          }
        }
      }

      // Check if user clicked reset / autorange
      if (
        event['xaxis.autorange'] ||
        event['xaxis2.autorange'] ||
        event['xaxis3.autorange']
      ) {
        setInternalZoomRange(null);
        if (onIntervalSelected) {
          onIntervalSelected(null);
        }
      }
    },
    [duration, onIntervalSelected]
  );

  const handleResetZoom = () => {
    setInternalZoomRange(null);
    if (onIntervalSelected) {
      onIntervalSelected(null);
    }
  };

  // Build 3 Synchronized Subplots in a Single Plotly Figure (Part 8, 9, 11)
  const { data, layout } = useMemo(() => {
    const traces: any[] = [];

    // Subplot 1: Waveform (Amplitude)
    traces.push({
      type: 'scatter',
      x: analysis.waveform.time,
      y: analysis.waveform.amplitude,
      mode: 'lines',
      name: 'Waveform',
      line: { color: '#2563EB', width: 1.3 },
      xaxis: 'x',
      yaxis: 'y',
      hoverinfo: 'x+y',
      hovertemplate: 'Time: %{x:.3f}s<br>Amplitude: %{y:.3f}<extra></extra>',
    } as any);

    // Subplot 2: Log Mel-Spectrogram (Scientific Colormap Viridis/Plasma)
    traces.push({
      type: 'heatmap',
      x: analysis.spectrogram.times,
      y: analysis.spectrogram.frequencies,
      z: analysis.spectrogram.db_matrix,
      colorscale: 'Viridis',
      showscale: false,
      xaxis: 'x2',
      yaxis: 'y2',
      hovertemplate:
        'Time: %{x:.2f}s<br>Frequency: %{y:.0f} Hz<br>Power: %{z:.1f} dB<extra></extra>',
    } as any);

    // Subplot 3: Pitch Contour (F0)
    traces.push({
      type: 'scatter',
      x: analysis.pitch_contour.times,
      y: analysis.pitch_contour.f0_hz,
      mode: 'lines',
      name: 'Pitch Contour (F0)',
      line: { color: '#4F46E5', width: 2.0 },
      xaxis: 'x3',
      yaxis: 'y3',
      connectgaps: false,
      hovertemplate: 'Time: %{x:.2f}s<br>F0: %{y:.1f} Hz<extra></extra>',
    } as any);

    // Playhead Marker: Synchronized across all 3 subplots
    if (currentTime !== undefined && currentTime >= 0) {
      [1, 2, 3].forEach((axisIdx) => {
        traces.push({
          type: 'scatter',
          x: [currentTime, currentTime],
          y: axisIdx === 1 ? [-1.05, 1.05] : axisIdx === 2 ? [0, 8000] : [0, 450],
          mode: 'lines',
          name: 'Playhead',
          line: { color: '#DC2626', width: 1.8, dash: 'dot' },
          xaxis: axisIdx === 1 ? 'x' : `x${axisIdx}`,
          yaxis: axisIdx === 1 ? 'y' : `y${axisIdx}`,
          showlegend: false,
          hoverinfo: 'none',
        } as any);
      });
    }

    // Dynamic Interval Overlay Shapes (Part 9)
    const shapes: any[] = [];
    if (activeTimeRange) {
      const [start, end] = activeTimeRange;

      // Subtle translucent purple overlay on Waveform
      shapes.push({
        type: 'rect',
        xref: 'x',
        yref: 'y',
        x0: start,
        x1: end,
        y0: -1.05,
        y1: 1.05,
        fillcolor: 'rgba(81, 69, 232, 0.12)',
        line: { color: '#5145E8', width: 1.5, dash: 'dash' },
      });

      // Dashed vertical bounding lines on Spectrogram
      shapes.push(
        {
          type: 'line',
          xref: 'x2',
          yref: 'y2',
          x0: start,
          x1: start,
          y0: 0,
          y1: 8000,
          line: { color: '#FFFFFF', width: 1.5, dash: 'dash' },
        },
        {
          type: 'line',
          xref: 'x2',
          yref: 'y2',
          x0: end,
          x1: end,
          y0: 0,
          y1: 8000,
          line: { color: '#FFFFFF', width: 1.5, dash: 'dash' },
        }
      );

      // Translucent purple overlay on Pitch Contour
      shapes.push({
        type: 'rect',
        xref: 'x3',
        yref: 'y3',
        x0: start,
        x1: end,
        y0: 0,
        y1: 450,
        fillcolor: 'rgba(81, 69, 232, 0.12)',
        line: { color: '#5145E8', width: 1.5, dash: 'dash' },
      });
    }

    const currentXRange = activeTimeRange || [0, duration];

    const plotLayout: any = {
      grid: { rows: 3, columns: 1, pattern: 'coupled', roworder: 'top to bottom' },
      shapes,
      paper_bgcolor: '#FFFFFF',
      plot_bgcolor: '#FAFBFD',
      height: 540,
      margin: { t: 30, b: 35, l: 65, r: 25 },
      showlegend: false,
      font: {
        family: 'Manrope, -apple-system, BlinkMacSystemFont, sans-serif',
        size: 11,
        color: '#172235',
      },

      // Subplot 1: Waveform (Row 1)
      xaxis: {
        domain: [0, 1],
        anchor: 'y',
        range: currentXRange,
        showticklabels: false,
        gridcolor: '#E5EAF1',
        zerolinecolor: '#CBD5E1',
      },
      yaxis: {
        domain: [0.71, 1.0],
        anchor: 'x',
        range: [-1.05, 1.05],
        title: { text: 'Amplitude', font: { size: 10, color: '#64748B' } },
        tickfont: { size: 9, color: '#64748B' },
        gridcolor: '#E5EAF1',
        zerolinecolor: '#CBD5E1',
      },

      // Subplot 2: Log Mel-Spectrogram (Row 2)
      xaxis2: {
        domain: [0, 1],
        anchor: 'y2',
        range: currentXRange,
        showticklabels: false,
        gridcolor: '#E5EAF1',
      },
      yaxis2: {
        domain: [0.36, 0.66],
        anchor: 'x2',
        range: [0, 8000],
        title: { text: 'Log Mel (Hz)', font: { size: 10, color: '#64748B' } },
        tickfont: { size: 9, color: '#64748B' },
        tickvals: [0, 1000, 2000, 4000, 8000],
        ticktext: ['0', '1k', '2k', '4k', '8k'],
        gridcolor: '#E5EAF1',
      },

      // Subplot 3: Pitch Contour (Row 3)
      xaxis3: {
        domain: [0, 1],
        anchor: 'y3',
        range: currentXRange,
        title: { text: 'Time (seconds)', font: { size: 10, color: '#64748B' } },
        tickfont: { size: 9, color: '#64748B' },
        gridcolor: '#E5EAF1',
        zerolinecolor: '#CBD5E1',
      },
      yaxis3: {
        domain: [0.0, 0.31],
        anchor: 'x3',
        range: [0, 450],
        title: { text: 'F0 (Hz)', font: { size: 10, color: '#64748B' } },
        tickfont: { size: 9, color: '#64748B' },
        tickvals: [0, 100, 200, 300, 400],
        gridcolor: '#E5EAF1',
      },

      // Section Titles for Each Trace
      annotations: [
        {
          text: '<b>Waveform (Amplitude)</b>',
          x: 0.01,
          y: 0.99,
          xref: 'paper',
          yref: 'paper',
          showarrow: false,
          font: { size: 11, color: '#172235' },
          xanchor: 'left',
          bgcolor: 'rgba(255, 255, 255, 0.85)',
        },
        {
          text: '<b>Log-Mel Spectrogram (64 Bands)</b>',
          x: 0.01,
          y: 0.65,
          xref: 'paper',
          yref: 'paper',
          showarrow: false,
          font: { size: 11, color: '#172235' },
          xanchor: 'left',
          bgcolor: 'rgba(255, 255, 255, 0.85)',
        },
        {
          text: '<b>Pitch Contour (pYIN Fundamental F0)</b>',
          x: 0.01,
          y: 0.30,
          xref: 'paper',
          yref: 'paper',
          showarrow: false,
          font: { size: 11, color: '#172235' },
          xanchor: 'left',
          bgcolor: 'rgba(255, 255, 255, 0.85)',
        },
      ],
    };

    return { data: traces, layout: plotLayout };
  }, [analysis, activeTimeRange, currentTime, duration]);

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] shadow-xs overflow-hidden">
      {/* Top Chart Toolbar */}
      <div className="p-3.5 border-b border-[#EDF0F4] flex flex-wrap items-center justify-between gap-2 bg-[#F7F9FC]/70">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-[#172235]">
            Synchronized Acoustic Tri-Plot
          </span>
          <span className="text-[11px] text-slate-400">
            • Drag horizontally to zoom; double-click or Reset to restore
          </span>
        </div>

        <div className="flex items-center gap-2">
          {activeTimeRange && (
            <span className="text-[11px] font-mono font-medium text-[#5145E8] bg-[#EEF0FF] px-2 py-0.5 rounded border border-[#D5DDE8]">
              Zoom: {activeTimeRange[0].toFixed(2)}s – {activeTimeRange[1].toFixed(2)}s (Δ{' '}
              {(activeTimeRange[1] - activeTimeRange[0]).toFixed(2)}s)
            </span>
          )}

          <button
            type="button"
            onClick={handleResetZoom}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-[#E3E9F1] transition shadow-2xs"
            title="Reset Zoom to full recording"
          >
            <RotateCcw size={12} />
            <span>Reset Zoom</span>
          </button>
        </div>
      </div>

      {/* Plotly Canvas Container */}
      <div className="w-full p-2">
        <Plot
          data={data}
          layout={layout}
          onRelayout={handleRelayout}
          config={{
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: [
              'lasso2d',
              'hoverClosestCartesian',
              'hoverCompareCartesian',
            ],
            displaylogo: false,
          }}
          style={{ width: '100%', height: '540px' }}
        />
      </div>
    </div>
  );
};

export default SynchronizedAudioLaboratoryChart;
