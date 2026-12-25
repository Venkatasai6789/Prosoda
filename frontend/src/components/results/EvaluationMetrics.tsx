import React from 'react';
import { FileAudio, TrendingUp, Sliders, Scale } from 'lucide-react';
import IngotStatCard from '../ui/IngotStatCard';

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
  const spread =
    minScore !== undefined && minScore !== null && maxScore !== undefined && maxScore !== null
      ? maxScore - minScore
      : null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <IngotStatCard
        label="Evaluated Utterances"
        value={utterancesEvaluated}
        unit={`/ ${totalRecordings} ${totalRecordings === 1 ? 'file' : 'files'}`}
        icon={<FileAudio size={14} strokeWidth={1.9} />}
        ratio={totalRecordings > 0 ? utterancesEvaluated / totalRecordings : 0}
        tone="mint"
        trendPrefix="16 kHz"
        trendPrefixClass="positive"
        footerText="mono validated"
      />

      <IngotStatCard
        label="Median Prediction"
        value={
          medianScore !== undefined && medianScore !== null ? `${medianScore.toFixed(1)}%` : '—'
        }
        icon={<Scale size={14} strokeWidth={1.9} />}
        ratio={medianScore !== undefined && medianScore !== null ? medianScore / 100 : 0}
        tone="navy"
        trendPrefix="Robust"
        trendPrefixClass="info"
        footerText="central tendency"
      />

      <IngotStatCard
        label="Prediction Range"
        value={
          minScore !== undefined &&
          minScore !== null &&
          maxScore !== undefined &&
          maxScore !== null
            ? `${minScore.toFixed(0)}–${maxScore.toFixed(0)}%`
            : '—'
        }
        icon={<TrendingUp size={14} strokeWidth={1.9} />}
        ratio={spread !== null ? Math.max(0.15, Math.min(1, spread / 100)) : 0}
        tone="cerulean"
        trendPrefix={spread !== null ? `Δ ${spread.toFixed(1)}%` : '—'}
        trendPrefixClass="muted"
        footerText="min-to-max spread"
      />

      <IngotStatCard
        label="Score Variability (σ)"
        value={
          isSingleRecording
            ? 'N/A*'
            : tokenInconsistency !== undefined && tokenInconsistency !== null
            ? `${tokenInconsistency.toFixed(1)}%`
            : '—'
        }
        icon={<Sliders size={14} strokeWidth={1.9} />}
        ratio={
          !isSingleRecording && tokenInconsistency !== undefined && tokenInconsistency !== null
            ? Math.min(1, tokenInconsistency / 40)
            : 0
        }
        tone="sky"
        trendPrefix={isSingleRecording ? '* ≥ 2 takes' : tokenInconsistency && tokenInconsistency > 15 ? 'Elevated' : 'Stable'}
        trendPrefixClass={isSingleRecording ? 'muted' : tokenInconsistency && tokenInconsistency > 15 ? 'danger' : 'positive'}
        footerText={isSingleRecording ? 'required for σ' : 'inter-token SD'}
      />
    </div>
  );
};

export default EvaluationMetrics;
