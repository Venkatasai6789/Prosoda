import React from 'react';
import {
  FileAudio,
  TrendingUp,
  Sliders,
  Scale,
} from 'lucide-react';

interface EvaluationMetricsProps {
  utterancesEvaluated: number;
  totalRecordings: number;
  medianScore?: number | null;
  minScore?: number | null;
  maxScore?: number | null;
  tokenInconsistency?: number | null;
}

export const EvaluationMetrics: React.FC<EvaluationMetricsProps> = ({
  utterancesEvaluated,
  totalRecordings,
  medianScore,
  minScore,
  maxScore,
  tokenInconsistency,
}) => {
  const isSingleRecording = utterancesEvaluated <= 1;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* Metric 1: Evaluated Recordings */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Evaluated Utterances
            </span>
            <FileAudio size={14} className="text-[#5145E8]" />
          </div>

          <div className="text-2xl font-bold text-[#172235]">
            {utterancesEvaluated}
            <span className="text-xs font-normal text-slate-400 ml-1.5">
              / {totalRecordings} {totalRecordings === 1 ? 'file' : 'files'}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-[#EDF0F4] text-[11px] text-slate-500 flex items-center justify-between">
          <span>Validation:</span>
          <span className="font-semibold text-[#25856C]">16kHz Mono Validated</span>
        </div>
      </div>

      {/* Metric 2: Median Prediction */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Median Prediction
            </span>
            <Scale size={14} className="text-[#5145E8]" />
          </div>

          <div className="text-2xl font-bold text-[#172235]">
            {medianScore !== undefined && medianScore !== null ? `${medianScore.toFixed(1)}%` : '—'}
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-[#EDF0F4] text-[11px] text-slate-500 flex items-center justify-between">
          <span>Central tendency:</span>
          <span className="font-medium text-slate-700">Robust Median</span>
        </div>
      </div>

      {/* Metric 3: Prediction Range */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Prediction Range
            </span>
            <TrendingUp size={14} className="text-[#5145E8]" />
          </div>

          <div className="text-2xl font-bold text-[#172235]">
            {minScore !== undefined && minScore !== null && maxScore !== undefined && maxScore !== null
              ? `${minScore.toFixed(0)}% – ${maxScore.toFixed(0)}%`
              : '—'}
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-[#EDF0F4] text-[11px] text-slate-500 flex items-center justify-between">
          <span>Spread:</span>
          <span className="font-medium text-slate-700">
            {minScore !== null && maxScore !== null ? `Δ ${(maxScore! - minScore!).toFixed(1)}%` : '—'}
          </span>
        </div>
      </div>

      {/* Metric 4: Token Inconsistency (Between-Recording Variability) */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-slate-400 mb-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Score Variability (SD)
            </span>
            <Sliders size={14} className="text-[#5145E8]" />
          </div>

          <div className="text-2xl font-bold text-[#172235]">
            {isSingleRecording ? (
              <span className="text-base font-semibold text-slate-400">N/A *</span>
            ) : tokenInconsistency !== undefined && tokenInconsistency !== null ? (
              `${tokenInconsistency.toFixed(1)}%`
            ) : (
              '—'
            )}
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-[#EDF0F4] text-[10.5px] text-slate-500 leading-snug">
          {isSingleRecording ? (
            <span className="italic text-slate-400">
              * Between-token variability requires ≥ 2 speech recordings.
            </span>
          ) : (
            <span>Inter-utterance standard deviation across recording scores.</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvaluationMetrics;
