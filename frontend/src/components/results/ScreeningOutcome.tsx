import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Activity,
  Layers,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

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

  // Clinical color system based on validated thresholds (Part 2.2)
  let statusTheme = {
    cardBg: 'bg-white',
    badgeBg: 'bg-[#FEF2F2]',
    badgeText: 'text-[#C94E57]',
    badgeBorder: 'border-[#FCA5A5]',
    accentBar: 'bg-[#C94E57]',
    scoreText: 'text-[#172235]',
    icon: <AlertTriangle size={17} className="text-[#C94E57]" />,
    interpretation:
      'The calibrated CAS classifier detected pronounced acoustic deviance across temporal, prosodic, and spectral dimensions relative to normative pediatric controls.',
  };

  if (meanScore < 40.0) {
    statusTheme = {
      cardBg: 'bg-white',
      badgeBg: 'bg-[#ECFDF5]',
      badgeText: 'text-[#25856C]',
      badgeBorder: 'border-[#A7F3D0]',
      accentBar: 'bg-[#25856C]',
      scoreText: 'text-[#172235]',
      icon: <CheckCircle2 size={17} className="text-[#25856C]" />,
      interpretation:
        'Acoustic parameters align closely with typically developing pediatric speech baselines across pitch stability, voice quality, and formant dynamics.',
    };
  } else if (meanScore < 65.0) {
    statusTheme = {
      cardBg: 'bg-white',
      badgeBg: 'bg-[#FFFBEB]',
      badgeText: 'text-[#C58A36]',
      badgeBorder: 'border-[#FCD34D]',
      accentBar: 'bg-[#C58A36]',
      scoreText: 'text-[#172235]',
      icon: <Activity size={17} className="text-[#C58A36]" />,
      interpretation:
        'Subtle acoustic variations detected. Speech features place within the intermediate monitoring band between normative and apraxic distributions.',
    };
  }

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] shadow-xs overflow-hidden">
      {/* Top Clinical Accent Bar */}
      <div className={`h-1.5 w-full ${statusTheme.accentBar}`} />

      <div className="p-6 space-y-5">
        {/* Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
              Screening Outcome
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusTheme.badgeBg} ${statusTheme.badgeText} ${statusTheme.badgeBorder}`}
              >
                {statusTheme.icon}
                <span>{riskLabel}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowMethodology(!showMethodology)}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-[#5145E8] transition-colors py-1 px-2 rounded-md hover:bg-slate-50 border border-transparent hover:border-slate-200"
          >
            <HelpCircle size={13} />
            <span>Methodology & Validation</span>
            {showMethodology ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        </div>

        {/* Expandable Model Methodology Note */}
        {showMethodology && (
          <div className="bg-[#F7F9FC] border border-[#E3E9F1] rounded-lg p-3 text-xs text-slate-600 space-y-1.5 leading-relaxed">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Layers size={13} className="text-[#5145E8]" />
              <span>856-Dimensional Multimodal ML Architecture</span>
            </div>
            <p>
              Inference is executed by extracting 88 acoustic functionals via <strong>openSMILE eGeMAPSv02</strong> and 768 deep speech representations from <strong>HuBERT Base Hidden Layer 9</strong> (mean-pooled across temporal frames). Normalization is calibrated through a trained StandardScaler and evaluated via a regularized logistic classifier validated using Leave-One-Speaker-Out (LOSO) cross-validation achieving 94.48% balanced accuracy.
            </p>
          </div>
        )}

        {/* Score & Context Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-1">
          {/* Main Numerical Presentation */}
          <div className="md:col-span-5 flex flex-col justify-center border-b md:border-b-0 md:border-r border-[#E3E9F1] pb-5 md:pb-0 md:pr-6">
            <div className="flex items-baseline gap-1">
              <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#172235]">
                {meanScore.toFixed(1)}
              </span>
              <span className="text-2xl font-bold text-slate-400">%</span>
            </div>

            <p className="text-xs font-medium text-slate-600 mt-2 leading-relaxed">
              Model screening prediction score across{' '}
              <strong className="text-slate-900">{utterancesEvaluated}</strong>{' '}
              {utterancesEvaluated === 1 ? 'recording' : 'recordings'}.
            </p>

            <span className="text-[11px] text-slate-400 mt-1 block">
              Quantifies empirical motor speech acoustic deviance.
            </span>
          </div>

          {/* Clinical Interpretation & Recommended Actions */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Clinical Interpretation
              </span>
              <p className="text-xs text-slate-700 leading-relaxed">
                {statusTheme.interpretation}
              </p>
            </div>

            {/* Recommended Next Step (Originating strictly from validated backend logic) */}
            {actionText && (
              <div className="bg-[#F7F9FC] border border-[#E3E9F1] rounded-lg p-3">
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500 block mb-0.5">
                  Recommended Clinical Action
                </span>
                <p className="text-xs font-bold text-slate-900">
                  {actionText}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScreeningOutcome;
