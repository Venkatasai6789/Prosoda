import React from 'react';
import { Users, Sparkles, Activity, GraduationCap } from 'lucide-react';
import type { PatientCohortStats } from './types';
import IngotStatCard from '../ui/IngotStatCard';

interface PatientSummaryStripProps {
  stats: PatientCohortStats;
}

export const PatientSummaryStrip: React.FC<PatientSummaryStripProps> = ({ stats }) => {
  const total = stats.total || 0;
  const ratio = (v: number) => (total > 0 ? v / total : 0);
  const pct = (v: number) => (total > 0 ? `${Math.round((v / total) * 100)}%` : '0%');

  return (
    <section
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5"
      aria-label="Pediatric Cohort Summary Metrics"
    >
      <IngotStatCard
        label="Total Patients"
        value={stats.total}
        icon={<Users size={14} strokeWidth={1.9} />}
        ratio={total > 0 ? Math.min(1, 0.35 + total / 100) : 0}
        tone="navy"
        trendPrefix="COHORT"
        trendPrefixClass="info"
        footerText="registered profiles"
      />
      <IngotStatCard
        label="Toddlers (2–3 yrs)"
        value={stats.toddlers}
        icon={<Sparkles size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.toddlers)}
        tone="sky"
        trendPrefix={pct(stats.toddlers)}
        trendPrefixClass="info"
        footerText="early intervention"
      />
      <IngotStatCard
        label="Early Childhood (4–5)"
        value={stats.earlyChildhood}
        icon={<Activity size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.earlyChildhood)}
        tone="mint"
        trendPrefix={pct(stats.earlyChildhood)}
        trendPrefixClass="positive"
        footerText="core diagnostic age"
      />
      <IngotStatCard
        label="School Age (6+ yrs)"
        value={stats.schoolAge}
        icon={<GraduationCap size={14} strokeWidth={1.9} />}
        ratio={ratio(stats.schoolAge)}
        tone="cerulean"
        trendPrefix={pct(stats.schoolAge)}
        trendPrefixClass="muted"
        footerText="monitoring stage"
      />
    </section>
  );
};

export default PatientSummaryStrip;
