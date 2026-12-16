import React from 'react';
import { ClipboardList, CheckCircle2, Clock3, AlertTriangle } from 'lucide-react';
import type { AssessmentSummaryStats } from '../../types/assessment';
import AssessmentMetric from './AssessmentMetric';

interface AssessmentSummaryProps {
  stats: AssessmentSummaryStats;
}

export const AssessmentSummary: React.FC<AssessmentSummaryProps> = ({ stats }) => {
  return (
    <section className="assessments-summary-strip" aria-label="Clinical Assessment Statistics">
      <AssessmentMetric
        label="TOTAL ASSESSMENTS"
        value={stats.total}
        icon={ClipboardList}
        variant="default"
      />
      <div className="summary-divider" aria-hidden="true" />
      <AssessmentMetric
        label="COMPLETED"
        value={stats.completed}
        icon={CheckCircle2}
        variant="completed"
      />
      <div className="summary-divider" aria-hidden="true" />
      <AssessmentMetric
        label="PENDING REVIEW"
        value={stats.pending}
        icon={Clock3}
        variant="pending"
      />
      <div className="summary-divider" aria-hidden="true" />
      <AssessmentMetric
        label="FLAGGED"
        value={stats.flagged}
        icon={AlertTriangle}
        variant="flagged"
      />
    </section>
  );
};

export default AssessmentSummary;
