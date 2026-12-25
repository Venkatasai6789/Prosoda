import React from 'react';
import { ClipboardList, CheckCircle2, Clock3, AlertTriangle } from 'lucide-react';
import type { AssessmentSummaryStats } from '../../types/assessment';
import IngotStatCard from '../ui/IngotStatCard';

interface AssessmentSummaryProps {
  stats: AssessmentSummaryStats;
}

export const AssessmentSummary: React.FC<AssessmentSummaryProps> = ({ stats }) => {
  const total = stats.total || 0;
  const ratio = (v: number) => (total > 0 ? v / total : 0);
  const pct = (v: number) => (total > 0 ? `${Math.round((v / total) * 100)}%` : '0%');

  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
      aria-label="Clinical Assessment Statistics"
    >
      <IngotStatCard
        label="Total Assessments"
        value={stats.total}
        icon={<ClipboardList size={14} strokeWidth={1.9} />}
        ratio={total > 0 ? Math.min(1, 0.35 + total / 100) : 0}
        tone="navy"
        trendPrefix="LIVE"
        trendPrefixClass="info"
        footerText="clinical dossiers"
      />
      <IngotStatCard
        label="Completed"
        value={stats.completed}
        icon={<CheckCircle2 size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.completed)}
        tone="mint"
        trendPrefix={pct(stats.completed)}
        trendPrefixClass="positive"
        footerText="evaluated & scored"
      />
      <IngotStatCard
        label="Pending Review"
        value={stats.pending}
        icon={<Clock3 size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.pending)}
        tone="sky"
        trendPrefix={pct(stats.pending)}
        trendPrefixClass="info"
        footerText="queued for screening"
      />
      <IngotStatCard
        label="Flagged"
        value={stats.flagged}
        icon={<AlertTriangle size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.flagged)}
        tone={stats.flagged > 0 ? 'rose' : 'cerulean'}
        trendPrefix={pct(stats.flagged)}
        trendPrefixClass={stats.flagged > 0 ? 'danger' : 'muted'}
        footerText="elevated risk follow-up"
      />
    </section>
  );
};

export default AssessmentSummary;
