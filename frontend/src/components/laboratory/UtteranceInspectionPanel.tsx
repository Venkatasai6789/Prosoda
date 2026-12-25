import React from 'react';
import { FileAudio, Play, RotateCcw } from 'lucide-react';
import type { AudioAnalysisResponse } from '../../services/assessmentApi';
import IngotHatchedBar from '../ui/IngotHatchedBar';

interface UtteranceInspectionPanelProps {
  analysis: AudioAnalysisResponse;
  selectedInterval?: [number, number] | null;
  onClearInterval?: () => void;
  onPlayInterval?: () => void;
}

export const UtteranceInspectionPanel: React.FC<UtteranceInspectionPanelProps> = ({
  analysis,
  selectedInterval,
  onClearInterval,
  onPlayInterval,
}) => {
  const feat = analysis.acoustic_features || {};
  const fmt = (val?: number | null, unit = '') =>
    typeof val === 'number' && !isNaN(val) ? `${val.toFixed(2)}${unit ? ` ${unit}` : ''}` : '—';
  const norm = (val: number | undefined | null, max: number) =>
    typeof val === 'number' && !isNaN(val) ? Math.min(100, (val / max) * 100) : 0;

  const isElevated = analysis.classification?.includes('Elevated');
  const isBorderline = analysis.classification?.includes('Borderline');

  return (
    <div className="ingot-card divide-y divide-[#ECF2F8] h-full flex flex-col overflow-hidden">
      {/* Header + Key Score */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[13.5px] font-bold text-[#1E293B]">
            Acoustic Metrics
          </span>
          {analysis.classification && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap shrink-0 ${
                isElevated
                  ? 'bg-[#FDF2F4] text-[#A63646] border-[#F0CDD3]'
                  : isBorderline
                  ? 'bg-[#EDF6FE] text-[#1665BA] border-[#C6E2FC]'
                  : 'bg-[#EBF7F2] text-[#127C5E] border-[#C4E7D9]'
              }`}
            >
              {isElevated ? 'Elevated' : isBorderline ? 'Monitor' : 'Low Risk'}
            </span>
          )}
        </div>

        <div className="bg-[#F4F9FE] border border-[#E2ECF6] rounded-[11px] p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-[11.5px] text-[#334155]">
            <FileAudio size={13} className="text-[#1E7AD8] shrink-0" />
            <span className="font-semibold truncate" title={analysis.original_filename}>
              {analysis.original_filename}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[22px] font-extrabold text-[#1E293B] tabular-nums leading-none">
              {typeof analysis.prediction_score === 'number'
                ? `${analysis.prediction_score.toFixed(1)}%`
                : '—'}
            </span>
            <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
              {analysis.duration.toFixed(2)}s
            </span>
          </div>
          {typeof analysis.prediction_score === 'number' && (
            <IngotHatchedBar
              percentage={analysis.prediction_score}
              tone={isElevated ? 'rose' : isBorderline ? 'cerulean' : 'mint'}
              height={7}
              showThumb={false}
            />
          )}
        </div>

        {/* Active Range Chip */}
        {selectedInterval ? (
          <div className="bg-[#EDF6FE] border border-[#CBE4FC] rounded-[10px] p-2.5 flex items-center justify-between gap-2 text-[11px]">
            <span className="font-mono font-semibold text-[#1665BA] tabular-nums">
              {selectedInterval[0].toFixed(2)}–{selectedInterval[1].toFixed(2)}s
            </span>
            <div className="flex items-center gap-1">
              {onPlayInterval && (
                <button
                  type="button"
                  onClick={onPlayInterval}
                  className="w-6 h-6 rounded-md bg-[#1E7AD8] text-white flex items-center justify-center cursor-pointer"
                  aria-label="Play interval"
                >
                  <Play size={10} className="fill-white" />
                </button>
              )}
              {onClearInterval && (
                <button
                  type="button"
                  onClick={onClearInterval}
                  className="w-6 h-6 rounded-md bg-white border border-[#CBE4FC] text-[#1E7AD8] flex items-center justify-center cursor-pointer"
                  aria-label="Clear interval"
                >
                  <RotateCcw size={10} />
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="text-[11px] text-[#8B9BB2] font-medium tabular-nums">
            Range: 0.00s – {analysis.duration.toFixed(2)}s (full take)
          </div>
        )}
      </div>

      {/* openSMILE eGeMAPSv02 — Clean Minimal Groups */}
      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#8B9BB2] block">
            Pitch (F0)
          </span>
          <IngotHatchedBar
            label="Mean F0"
            valueLabel={fmt(feat.f0_mean_hz, 'Hz')}
            percentage={norm(feat.f0_mean_hz, 400)}
            tone="cerulean"
            height={7}
            showThumb={false}
          />
          <IngotHatchedBar
            label="F0 SD"
            valueLabel={fmt(feat.f0_sd_hz, 'Hz')}
            percentage={norm(feat.f0_sd_hz, 120)}
            tone="sky"
            height={7}
            showThumb={false}
          />
        </div>

        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#8B9BB2] block">
            Voice Quality
          </span>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#F4F9FE] border border-[#E2ECF6] rounded-[9px] px-2.5 py-2">
              <span className="text-[10px] text-[#8B9BB2] block">Jitter</span>
              <span className="font-mono text-[12px] font-bold text-[#1E293B] tabular-nums">
                {fmt(feat.jitter_pct, '%')}
              </span>
            </div>
            <div className="bg-[#F4F9FE] border border-[#E2ECF6] rounded-[9px] px-2.5 py-2">
              <span className="text-[10px] text-[#8B9BB2] block">Shimmer</span>
              <span className="font-mono text-[12px] font-bold text-[#1E293B] tabular-nums">
                {fmt(feat.shimmer_db, 'dB')}
              </span>
            </div>
          </div>
          <IngotHatchedBar
            label="HNR"
            valueLabel={fmt(feat.hnr_db, 'dB')}
            percentage={norm(feat.hnr_db, 25)}
            tone="navy"
            height={7}
            showThumb={false}
          />
        </div>

        <div className="space-y-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#8B9BB2] block">
            Vowel Formants
          </span>
          <IngotHatchedBar
            label="F1 Mean"
            valueLabel={fmt(feat.f1_mean_hz, 'Hz')}
            percentage={norm(feat.f1_mean_hz, 1200)}
            tone="cerulean"
            height={7}
            showThumb={false}
          />
          <IngotHatchedBar
            label="F2 Mean"
            valueLabel={fmt(feat.f2_mean_hz, 'Hz')}
            percentage={norm(feat.f2_mean_hz, 3000)}
            tone="sky"
            height={7}
            showThumb={false}
          />
        </div>
      </div>
    </div>
  );
};

export default UtteranceInspectionPanel;
