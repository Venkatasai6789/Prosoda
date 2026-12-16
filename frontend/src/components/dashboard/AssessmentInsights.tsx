import React, { useState } from 'react';
import { Activity, BarChart2, Info } from 'lucide-react';
import type { AssessmentSummaryStats } from '../../services/assessmentApi';

interface AssessmentInsightsProps {
  stats?: AssessmentSummaryStats;
}

export const AssessmentInsights: React.FC<AssessmentInsightsProps> = ({ stats }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const total = stats?.total ?? 0;
  const completed = stats?.completed ?? 0;
  const flagged = stats?.flagged ?? 0;

  const hasData = total > 0;
  const completionPercentage = hasData ? Math.round((completed / total) * 100) : 0;
  const flaggedPercentage = hasData ? Math.round((flagged / total) * 100) : 0;

  return (
    <div className="insights-panel flex flex-col justify-between h-full">
      {/* Header */}
      <div className="panel-header">
        <div className="panel-title-group">
          <h3 className="panel-title">Assessment Insights</h3>
          <p className="panel-caption">Operational efficiency & risk detection</p>
        </div>

        <div className="relative">
          <button
            type="button"
            className="info-icon-btn"
            onClick={() => setShowTooltip(!showTooltip)}
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            aria-label="Information about assessment insights"
          >
            <Info size={15} strokeWidth={1.8} />
          </button>

          {showTooltip && (
            <div className="absolute right-0 top-full mt-2 w-60 p-2.5 bg-slate-900 text-white text-[11px] rounded-lg shadow-xl z-30 leading-relaxed pointer-events-none">
              Live operational metrics derived directly from registered assessments and acoustic screening outcomes.
            </div>
          )}
        </div>
      </div>

      {/* Two Insights blocks */}
      <div className="insights-content">
        {/* Insight 1 */}
        <div className="insight-item">
          <div className="insight-icon-wrapper" aria-hidden="true">
            <Activity size={17} strokeWidth={2.2} />
          </div>

          <div className="insight-text">
            <span className="insight-value">
              {hasData ? `${completionPercentage}%` : '—'}
            </span>
            <span className="insight-label">
              {hasData
                ? `Screenings completed (${completed} of ${total})`
                : 'No screenings registered yet'}
            </span>
          </div>
        </div>

        {/* Thin Divider */}
        <div className="insight-divider" />

        {/* Insight 2 */}
        <div className="insight-item">
          <div className="insight-icon-wrapper violet" aria-hidden="true">
            <BarChart2 size={17} strokeWidth={2.2} />
          </div>

          <div className="insight-text">
            <span className="insight-value">
              {hasData ? `${flaggedPercentage}%` : '—'}
            </span>
            <span className="insight-label">
              {hasData
                ? `Flagged for clinical review (${flagged} of ${total})`
                : 'No clinical risk flags detected'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssessmentInsights;

