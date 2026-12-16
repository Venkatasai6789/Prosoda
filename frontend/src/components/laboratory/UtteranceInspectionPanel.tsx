import React from 'react';
import {
  FileAudio,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { AudioAnalysisResponse } from '../../services/assessmentApi';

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

  const formatFeature = (val?: number | null, unit: string = ''): string => {
    if (val === undefined || val === null || isNaN(val)) {
      return 'Unavailable';
    }
    return `${val.toFixed(2)}${unit ? ' ' + unit : ''}`;
  };

  const isElevated = analysis.classification?.includes('Elevated');
  const isBorderline = analysis.classification?.includes('Borderline');

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] shadow-xs divide-y divide-[#EDF0F4] h-full flex flex-col justify-between">
      {/* 1. Recording Identity & Inspected Interval Section */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Acoustic Inspection
          </span>
          {analysis.classification && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                isElevated
                  ? 'bg-[#FEF2F2] text-[#C94E57] border border-[#FCA5A5]'
                  : isBorderline
                  ? 'bg-[#FFFBEB] text-[#C58A36] border border-[#FCD34D]'
                  : 'bg-[#ECFDF5] text-[#25856C] border border-[#A7F3D0]'
              }`}
            >
              {isElevated ? <AlertTriangle size={10} /> : <CheckCircle2 size={10} />}
              <span>{analysis.classification}</span>
            </span>
          )}
        </div>

        {/* Recording File Details */}
        <div className="bg-[#F7F9FC] border border-[#E3E9F1] rounded-lg p-3 space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <FileAudio size={14} className="text-[#5145E8] shrink-0" />
            <span className="font-semibold text-slate-800 truncate" title={analysis.original_filename}>
              {analysis.original_filename}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px] text-slate-600">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Duration</span>
              <strong className="text-slate-800">{analysis.duration.toFixed(2)}s</strong>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Prediction</span>
              <strong className="text-[#172235]">
                {analysis.prediction_score !== undefined && analysis.prediction_score !== null
                  ? `${analysis.prediction_score.toFixed(1)}%`
                  : 'Pending'}
              </strong>
            </div>
          </div>
        </div>

        {/* Active Inspection Interval (Synchronized with chart zoom/selection) */}
        <div className="pt-1">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block mb-1.5">
            Inspected Time Range
          </span>

          {selectedInterval ? (
            <div className="bg-[#EEF0FF]/60 border border-[#D5DDE8] rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600">Selected Interval:</span>
                <span className="font-mono font-bold text-[#5145E8]">
                  {selectedInterval[0].toFixed(2)}s – {selectedInterval[1].toFixed(2)}s
                </span>
              </div>

              <div className="flex justify-between items-center text-[11px] text-slate-500">
                <span>Window Duration:</span>
                <span className="font-mono font-medium text-slate-800">
                  {(selectedInterval[1] - selectedInterval[0]).toFixed(2)}s
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {onPlayInterval && (
                  <button
                    type="button"
                    onClick={onPlayInterval}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1 px-2 rounded-md text-xs font-semibold bg-[#5145E8] text-white hover:bg-[#4335CE] transition"
                  >
                    <Play size={11} className="fill-white" />
                    <span>Play Interval</span>
                  </button>
                )}
                {onClearInterval && (
                  <button
                    type="button"
                    onClick={onClearInterval}
                    className="inline-flex items-center justify-center gap-1 py-1 px-2 rounded-md text-xs font-semibold bg-white border border-[#E3E9F1] text-slate-600 hover:bg-slate-50 transition"
                  >
                    <RotateCcw size={11} />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#F7F9FC] border border-[#E3E9F1] rounded-lg p-2.5 text-xs text-slate-500 leading-relaxed">
              <span className="font-semibold text-slate-700 block mb-0.5">Full Recording (0.00s – {analysis.duration.toFixed(2)}s)</span>
              Drag across the waveform to inspect a specific syllable or token window.
            </div>
          )}
        </div>
      </div>

      {/* 2. Acoustic Feature Inspection (openSMILE eGeMAPSv02) */}
      <div className="p-4 space-y-3.5 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            openSMILE eGeMAPSv02 Functionals
          </span>
          <span className="text-[10px] font-mono text-slate-400">88 features</span>
        </div>

        {/* Group A: Fundamental Frequency (Pitch) */}
        <div className="space-y-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
            Pitch Dynamics (F0)
          </span>
          <div className="bg-[#F7F9FC] rounded-lg p-2.5 border border-[#E3E9F1] space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Mean F0:</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.f0_mean_hz, 'Hz')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">F0 Std Dev:</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.f0_sd_hz, 'Hz')}
              </span>
            </div>
          </div>
        </div>

        {/* Group B: Voice Quality & Perturbation */}
        <div className="space-y-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
            Voice Quality & Stability
          </span>
          <div className="bg-[#F7F9FC] rounded-lg p-2.5 border border-[#E3E9F1] space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Jitter (local):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.jitter_pct, '%')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Shimmer (local):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.shimmer_db, 'dB')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Harmonics-to-Noise (HNR):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.hnr_db, 'dB')}
              </span>
            </div>
          </div>
        </div>

        {/* Group C: Resonance & Articulation (Formants) */}
        <div className="space-y-1.5">
          <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
            Formant Frequencies (Vowels)
          </span>
          <div className="bg-[#F7F9FC] rounded-lg p-2.5 border border-[#E3E9F1] space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-slate-600">First Formant (F1 Mean):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.f1_mean_hz, 'Hz')}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Second Formant (F2 Mean):</span>
              <span className="font-mono font-bold text-slate-900">
                {formatFeature(feat.f2_mean_hz, 'Hz')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UtteranceInspectionPanel;
