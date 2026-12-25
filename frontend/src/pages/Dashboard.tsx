import React, { useState, useEffect } from 'react';
import { FileText, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import ScreeningTrends from '../components/dashboard/ScreeningTrends';
import AssessmentInsights from '../components/dashboard/AssessmentInsights';
import CohortBalanceChart from '../components/dashboard/CohortBalanceChart';
import RiskTrajectoryChart, { type RiskTrendPoint } from '../components/dashboard/RiskTrajectoryChart';
import RecentAssessments from '../components/dashboard/RecentAssessments';
import IngotStatCard from '../components/ui/IngotStatCard';
import { assessmentApi, type AssessmentSummaryStats } from '../services/assessmentApi';
import type { RecentAssessment, ScreeningTrendPoint } from '../types/dashboard';

export const Dashboard: React.FC = () => {
  const [summaryStats, setSummaryStats] = useState<AssessmentSummaryStats>({
    total: 0,
    completed: 0,
    pending: 0,
    flagged: 0,
  });
  const [recentAssessments, setRecentAssessments] = useState<RecentAssessment[]>([]);
  const [screeningTrends, setScreeningTrends] = useState<ScreeningTrendPoint[]>([]);
  const [riskTrends, setRiskTrends] = useState<RiskTrendPoint[]>([]);

  useEffect(() => {
    let active = true;

    assessmentApi
      .listAssessments({ pageSize: 100 })
      .then((data) => {
        if (!active) return;
        setSummaryStats(data.stats);

        if (data.records && data.records.length > 0) {
          const mapped: RecentAssessment[] = data.records.slice(0, 6).map((r) => {
            const formattedDate = r.assessment_date
              ? new Date(r.assessment_date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: '2-digit',
                  year: 'numeric',
                })
              : '—';
            return {
              id: r.id,
              name: r.child_name || `Patient ${r.patient_id}`,
              age: `${r.age_years}y ${r.age_months}m`,
              reference: r.assessment_reference,
              date: formattedDate,
              status: (r.status === 'completed'
                ? 'Completed'
                : r.status === 'in_review'
                ? 'In Review'
                : r.status === 'flagged'
                ? 'Flagged'
                : 'Pending') as RecentAssessment['status'],
            };
          });
          setRecentAssessments(mapped);

          // Aggregate live monthly counts + mean risk probabilities from DB records
          const monthMap = new Map<
            string,
            { completed: number; elevated: number; scoreSum: number; scoreCount: number }
          >();

          const chronological = [...data.records].sort(
            (a, b) =>
              new Date(a.assessment_date || 0).getTime() -
              new Date(b.assessment_date || 0).getTime()
          );

          chronological.forEach((rec) => {
            if (!rec.assessment_date) return;
            const d = new Date(rec.assessment_date);
            const m = d.toLocaleString('en-US', { month: 'short' });
            const curr = monthMap.get(m) || {
              completed: 0,
              elevated: 0,
              scoreSum: 0,
              scoreCount: 0,
            };
            if (rec.status === 'completed') curr.completed += 1;
            if (
              rec.status === 'flagged' ||
              (rec.risk_label && rec.risk_label.toLowerCase().includes('elevated'))
            ) {
              curr.elevated += 1;
            }
            if (typeof rec.mean_score === 'number' && !Number.isNaN(rec.mean_score)) {
              curr.scoreSum += rec.mean_score;
              curr.scoreCount += 1;
            }
            monthMap.set(m, curr);
          });

          const trends: ScreeningTrendPoint[] = Array.from(monthMap.entries()).map(
            ([month, counts]) => ({
              month,
              completed: counts.completed,
              elevated: counts.elevated,
            })
          );
          setScreeningTrends(trends);

          const scores: RiskTrendPoint[] = Array.from(monthMap.entries())
            .filter(([, c]) => c.scoreCount > 0)
            .map(([label, c]) => ({
              label,
              score: c.scoreSum / c.scoreCount,
              count: c.scoreCount,
            }));
          setRiskTrends(scores);
        } else {
          setRecentAssessments([]);
          setScreeningTrends([]);
          setRiskTrends([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.warn('API unavailable or empty:', err);
        setRecentAssessments([]);
        setScreeningTrends([]);
        setRiskTrends([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const total = summaryStats.total || 0;
  const pctRatio = (v: number) => (total > 0 ? v / total : 0);
  const pctLabel = (v: number) => (total > 0 ? `${Math.round((v / total) * 100)}%` : '0%');

  return (
    <main className="space-y-4">
      {/* Page Heading & Primary CTA */}
      <DashboardHeader />

      {/* Row 1: 4 Signature Ingot UI Tick-Meter KPI Cards */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        aria-label="Key Clinical Indicators"
      >
        <IngotStatCard
          label="Total Assessments"
          value={summaryStats.total}
          icon={<FileText size={14} strokeWidth={1.9} />}
          ratio={total > 0 ? Math.min(1, 0.35 + total / 100) : 0}
          tone="navy"
          trendPrefix="LIVE"
          trendPrefixClass="info"
          footerText="registered screening dossiers"
        />

        <IngotStatCard
          label="Completed"
          value={summaryStats.completed}
          icon={<CheckCircle2 size={14} strokeWidth={1.9} />}
          ratio={pctRatio(summaryStats.completed)}
          tone="mint"
          trendPrefix={pctLabel(summaryStats.completed)}
          trendPrefixClass="positive"
          footerText="of total assessments"
        />

        <IngotStatCard
          label="Pending Review"
          value={summaryStats.pending}
          icon={<Clock size={14} strokeWidth={1.9} />}
          ratio={pctRatio(summaryStats.pending)}
          tone="sky"
          trendPrefix={pctLabel(summaryStats.pending)}
          trendPrefixClass="info"
          footerText="awaiting inference / review"
        />

        <IngotStatCard
          label="Flagged Follow-up"
          value={summaryStats.flagged}
          icon={<AlertTriangle size={14} strokeWidth={1.9} />}
          ratio={pctRatio(summaryStats.flagged)}
          tone={summaryStats.flagged > 0 ? 'rose' : 'cerulean'}
          trendPrefix={pctLabel(summaryStats.flagged)}
          trendPrefixClass={summaryStats.flagged > 0 ? 'danger' : 'muted'}
          footerText="recommended SLP follow-up"
        />
      </section>

      {/* Row 2: 12-Month Dual Comparison Chart + Hatched Assessment Volume Panel */}
      <section
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.78fr)_minmax(300px,1fr)] gap-4 items-stretch"
        aria-label="Clinical Trends and Volume"
      >
        <div className="ingot-card p-5 min-w-0">
          <ScreeningTrends data={screeningTrends} />
        </div>

        <div className="ingot-card p-5 min-w-0">
          <AssessmentInsights stats={summaryStats} />
        </div>
      </section>

      {/* Row 3: Diverging Cohort Balance Pill Bars + Risk Probability Trajectory */}
      <section
        className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.06fr)] gap-4 items-stretch"
        aria-label="Balance and Risk Trajectory"
      >
        <div className="ingot-card p-5 min-w-0">
          <CohortBalanceChart data={screeningTrends} />
        </div>

        <div className="ingot-card p-5 min-w-0">
          <RiskTrajectoryChart data={riskTrends} />
        </div>
      </section>

      {/* Row 4: Full-width Recent Assessments Clinical Records */}
      <section aria-label="Recent Assessments">
        <RecentAssessments assessments={recentAssessments} />
      </section>
    </main>
  );
};

export default Dashboard;
