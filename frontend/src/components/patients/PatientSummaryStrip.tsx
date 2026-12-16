import React from 'react';
import { Users, Sparkles, Activity, GraduationCap } from 'lucide-react';
import type { PatientCohortStats } from './types';

interface PatientSummaryStripProps {
  stats: PatientCohortStats;
}

export const PatientSummaryStrip: React.FC<PatientSummaryStripProps> = ({ stats }) => {
  return (
    <section className="patients-summary-strip" aria-label="Pediatric Cohort Summary Metrics">
      {/* 1. Total Enrolled Patients */}
      <div className="patients-summary-metric patients-metric-total">
        <div className="patients-metric-header">
          <span className="patients-metric-label">TOTAL PATIENTS</span>
          <Users size={14} className="patients-metric-icon" strokeWidth={2} />
        </div>
        <div className="patients-metric-value-row">
          <span className="patients-metric-value">{stats.total}</span>
          <span className="patients-metric-subtext">registered</span>
        </div>
      </div>

      <div className="patients-summary-divider" aria-hidden="true" />

      {/* 2. Toddlers (2-3 years) */}
      <div className="patients-summary-metric patients-metric-toddler">
        <div className="patients-metric-header">
          <span className="patients-metric-label">TODDLERS (2–3 YRS)</span>
          <Sparkles size={14} className="patients-metric-icon" strokeWidth={2} />
        </div>
        <div className="patients-metric-value-row">
          <span className="patients-metric-value">{stats.toddlers}</span>
          <span className="patients-metric-subtext">early intervention</span>
        </div>
      </div>

      <div className="patients-summary-divider" aria-hidden="true" />

      {/* 3. Early Childhood (4-5 years) */}
      <div className="patients-summary-metric patients-metric-early">
        <div className="patients-metric-header">
          <span className="patients-metric-label">EARLY CHILDHOOD (4–5 YRS)</span>
          <Activity size={14} className="patients-metric-icon" strokeWidth={2} />
        </div>
        <div className="patients-metric-value-row">
          <span className="patients-metric-value">{stats.earlyChildhood}</span>
          <span className="patients-metric-subtext">core diagnostic age</span>
        </div>
      </div>

      <div className="patients-summary-divider" aria-hidden="true" />

      {/* 4. School Age (6+ years) */}
      <div className="patients-summary-metric patients-metric-school">
        <div className="patients-metric-header">
          <span className="patients-metric-label">SCHOOL AGE (6+ YRS)</span>
          <GraduationCap size={14} className="patients-metric-icon" strokeWidth={2} />
        </div>
        <div className="patients-metric-value-row">
          <span className="patients-metric-value">{stats.schoolAge}</span>
          <span className="patients-metric-subtext">monitoring stage</span>
        </div>
      </div>
    </section>
  );
};

export default PatientSummaryStrip;
