import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Activity,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Layers,
  ArrowRight,
} from 'lucide-react';
import IngotHatchedBar, { type HatchedBarTone } from '../ui/IngotHatchedBar';

interface ScreeningOutcomeProps {
  meanScore: number;
  riskLabel: string;
  actionText?: string;
  utterancesEvaluated: number;
}

export const ScreeningOutcome: React.FC<ScreeningOutcomeProps> = ({
  meanScore,
  riskLabel,
  actionText,
  utterancesEvaluated,
}) => {
  const [showMethodology, setShowMethodology] = useState(false);

  let statusTheme: {
    badgeCls: string;
    barTone: HatchedBarTone;
    calloutBg: string;
    icon: React.ReactNode;
    summary: string;
    tier: string;
  } = {
    badgeCls: 'bg-[#FDF2F4] text-[#A63646] border-[#F0CDD3]',
    barTone: 'rose',
    calloutBg: 'bg-[#F4F9FE] border-[#DCEBF9]',
    icon: <AlertCircle size={14} className="text-[#C24B5B]" />,
    summary: 'Pronounced deviation from age-matched typical speech norms.',
    tier: 'High Priority',
  };

  if (meanScore < 40.0) {
    statusTheme = {
      badgeCls: 'bg-[#EBF7F2] text-[#127C5E] border-[#C4E7D9]',
      barTone: 'mint',
      calloutBg: 'bg-[#F4F9FE] border-[#DCEBF9]',
      icon: <CheckCircle2 size={14} className="text-[#169B75]" />,
      summary: 'Within typical pediatric acoustic reference norms.',
      tier: 'Typical Range',
    };
  } else if (meanScore < 65.0) {
    statusTheme = {
      badgeCls: 'bg-[#EDF6FE] text-[#1665BA] border-[#C6E2FC]',
      barTone: 'cerulean',
      calloutBg: 'bg-[#F4F9FE] border-[#DCEBF9]',
      icon: <Activity size={14} className="text-[#1E7AD8]" />,
      summary: 'Intermediate acoustic variation — follow-up monitoring advised.',
      tier: 'Monitoring',
    };
  }

  return (
    <div className="ingot-card p-6 space-y-5">
      {/* Top Row: Clean Badge + Methodology Toggle (NO harsh dark/red top border stripe) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B]">
            Screening Outcome
          </span>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-semibold border ${statusTheme.badgeCls}`}
          >
            {statusTheme.icon}
            <span>{riskLabel}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowMethodology(!showMethodology)}
          className="ingot-filter-pill h-[32px] text-[11.5px]"
        >
          <HelpCircle size={13} className="text-[#1E7AD8]" />
          <span>Methodology</span>
          {showMethodology ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {showMethodology && (
        <div className="bg-[#F4F9FE] border border-[#DCEBF9] rounded-[12px] px-4 py-3 text-[12px] text-[#475569] flex items-start gap-2.5 leading-relaxed">
          <Layers size={15} className="text-[#1E7AD8] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[#1E293B]">856-dim Multimodal Pipeline:</strong> 88{' '}
            openSMILE eGeMAPSv02 functionals + 768 HuBERT Layer 9 embeddings · Speaker-balanced
            Logistic Regression (UltraSuite, n=2,429, 72 children) ·{' '}
            <strong>98.38% LOSO balanced acc.</strong> (95.74% duration-matched). Screens speech
            disorder vs. typical development.
          </span>
        </div>
      )}

      {/* Main Content: Crisp Left Score + Right Recommended Next Step */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: Score & Hatched Meter */}
        <div className="md:col-span-5 flex flex-col gap-3 md:pr-6 md:border-r border-[#ECF2F8]">
          <div className="flex items-baseline gap-3">
            <div className="flex items-baseline">
              <span className="font-display text-[46px] font-extrabold tracking-[-0.04em] text-[#1E293B] tabular-nums leading-none">
                {meanScore.toFixed(1)}
              </span>
              <span className="font-display text-[20px] font-bold text-[#8B9BB2] ml-0.5">%</span>
            </div>
            <span className="text-[11.5px] font-medium text-[#64748B] tabular-nums">
              {utterancesEvaluated} {utterancesEvaluated === 1 ? 'take' : 'takes'} · {statusTheme.tier}
            </span>
          </div>

          <div>
            <IngotHatchedBar percentage={meanScore} tone={statusTheme.barTone} height={16} />
            <div className="flex justify-between text-[10px] font-semibold text-[#8B9BB2] mt-1.5 tabular-nums">
              <span>0% Low</span>
              <span>40% Monitor</span>
              <span>65% Elevated</span>
              <span>100%</span>
            </div>
          </div>
        </div>

        {/* Right: Minimal Summary + Action Pill */}
        <div className="md:col-span-7 flex flex-col gap-3">
          <p className="text-[13.5px] font-medium text-[#334155] leading-relaxed">
            {statusTheme.summary}
          </p>

          {actionText && (
            <div
              className={`rounded-[12px] border px-4 py-3 flex items-center justify-between gap-3 ${statusTheme.calloutBg}`}
            >
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-[0.07em] text-[#1E7AD8] block mb-0.5">
                  Next Step
                </span>
                <p className="text-[13px] font-semibold text-[#1E293B] truncate" title={actionText}>
                  {actionText}
                </p>
              </div>
              <span className="w-8 h-8 rounded-[9px] bg-white border border-[#DCEBF9] text-[#1E7AD8] flex items-center justify-center shrink-0">
                <ArrowRight size={14} />
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScreeningOutcome;
