import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';
import type { AssessmentSummaryStats } from '../../services/assessmentApi';
import IngotHatchedBar from '../ui/IngotHatchedBar';

interface AssessmentInsightsProps {
  stats?: AssessmentSummaryStats;
}

export const AssessmentInsights: React.FC<AssessmentInsightsProps> = ({ stats }) => {
  const [showInfo, setShowInfo] = useState(false);

  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const pending = stats?.pending ?? 0;
  const flagged = stats?.flagged ?? 0;

  const pct = (val: number) => (total > 0 ? Math.round((val / total) * 100) : 0);

  return (
    <div className="flex flex-col justify-between h-full">
      {/* Header styled verbatim after Ingot "Gross Volume" card */}
      <div className="flex items-start justify-between gap-2 mb-1">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B] tracking-[-0.02em]">
            Assessment Volume
          </h3>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="font-display text-[28px] font-bold text-[#1E293B] tracking-[-0.03em] tabular-nums leading-none">
              {total}
            </span>
            <span className="text-[12px] font-medium text-[#5C6F91]">
              {total > 0 ? `${pct(completed)}% completed` : 'total dossiers'}
            </span>
          </div>
        </div>

        <div className="relative">
          <button
            type="button"
            className="w-8 h-8 rounded-[9px] border border-[#E2EAF4] bg-[#FAFDFE] text-[#7F93B2] hover:text-[#1E293B] hover:bg-[#F4F8FD] flex items-center justify-center transition-colors cursor-pointer"
            onClick={() => setShowInfo(!showInfo)}
            aria-label="Assessment volume methodology"
          >
            <MoreVertical size={14} strokeWidth={1.9} />
          </button>

          {showInfo && (
            <div className="absolute right-0 top-full mt-2 w-60 p-3 bg-[#1E7AD8] text-white text-[11px] rounded-[11px] shadow-[0_12px_28px_rgba(27,39,77,0.22)] z-30 leading-relaxed">
              Live clinical throughput derived directly from SQLite assessment dossiers and screening classification outcomes.
            </div>
          )}
        </div>
      </div>

      {/* Three signature Ingot hatched horizontal progress bars (Mind Bridge Blue ramp) */}
      <div className="flex flex-col gap-4 mt-4">
        <IngotHatchedBar
          label="Completed Screenings"
          valueLabel={`${completed} (${pct(completed)}%)`}
          percentage={pct(completed)}
          tone="navy"
          height={20}
        />

        <IngotHatchedBar
          label="Flagged Follow-Up"
          valueLabel={`${flagged} (${pct(flagged)}%)`}
          percentage={pct(flagged)}
          tone="cerulean"
          height={20}
        />

        <IngotHatchedBar
          label="Pending Review"
          valueLabel={`${pending} (${pct(pending)}%)`}
          percentage={pct(pending)}
          tone="sky"
          height={20}
        />
      </div>
    </div>
  );
};

export default AssessmentInsights;
