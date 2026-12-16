import React, { useState, useEffect } from 'react';
import DashboardHeader from '../components/dashboard/DashboardHeader';
import StatCard from '../components/dashboard/StatCard';
import ScreeningTrends from '../components/dashboard/ScreeningTrends';
import AssessmentInsights from '../components/dashboard/AssessmentInsights';
import RecentAssessments from '../components/dashboard/RecentAssessments';
import { assessmentApi, type AssessmentSummaryStats } from '../services/assessmentApi';
import type { RecentAssessment, ScreeningTrendPoint, StatItem } from '../types/dashboard';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<StatItem[]>([
    { label: 'Total Assessments', value: '0', icon: 'fileText' },
    { label: 'Completed', value: '0', icon: 'checkCircle' },
    { label: 'Pending Review', value: '0', icon: 'clock' },
    { label: 'Flagged for Follow-up', value: '0', icon: 'alertTriangle' },
  ]);
  const [summaryStats, setSummaryStats] = useState<AssessmentSummaryStats>({
    total: 0,
    completed: 0,
    pending: 0,
    flagged: 0,
  });
  const [recentAssessments, setRecentAssessments] = useState<RecentAssessment[]>([]);
  const [screeningTrends, setScreeningTrends] = useState<ScreeningTrendPoint[]>([]);

  useEffect(() => {
    let active = true;

    assessmentApi
      .listAssessments({ pageSize: 50 })
      .then((data) => {
        if (!active) return;
        setSummaryStats(data.stats);
        setStats([
          { label: 'Total Assessments', value: data.stats.total.toString(), icon: 'fileText' },
          { label: 'Completed', value: data.stats.completed.toString(), icon: 'checkCircle' },
          { label: 'Pending Review', value: data.stats.pending.toString(), icon: 'clock' },
          { label: 'Flagged for Follow-up', value: data.stats.flagged.toString(), icon: 'alertTriangle' },
        ]);

        if (data.records && data.records.length > 0) {
          const mapped: RecentAssessment[] = data.records.slice(0, 6).map((r) => {
            const formattedDate = r.assessment_date
              ? new Date(r.assessment_date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: '2-digit',
                  year: 'numeric',
                })
              : 'â€”';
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
                : 'Pending') as any,
            };
          });
          setRecentAssessments(mapped);

          // Compute real screening trends by month from real database records
          const monthMap = new Map<string, { completed: number; elevated: number }>();
          data.records.forEach((rec) => {
            if (!rec.assessment_date) return;
            const d = new Date(rec.assessment_date);
            const m = d.toLocaleString('en-US', { month: 'short' });
            const curr = monthMap.get(m) || { completed: 0, elevated: 0 };
            if (rec.status === 'completed') {
              curr.completed += 1;
            }
            if (rec.status === 'flagged' || (rec.risk_label && rec.risk_label.toLowerCase().includes('elevated'))) {
              curr.elevated += 1;
            }
            monthMap.set(m, curr);
          });

          if (monthMap.size > 0) {
            const trends: ScreeningTrendPoint[] = Array.from(monthMap.entries()).map(([month, counts]) => ({
              month,
              completed: counts.completed,
              elevated: counts.elevated,
            }));
            setScreeningTrends(trends);
          } else {
            setScreeningTrends([]);
          }
        } else {
          setRecentAssessments([]);
          setScreeningTrends([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        console.warn('API unavailable or empty:', err);
        setRecentAssessments([]);
        setScreeningTrends([]);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      {/* Page Heading & Action */}
      <DashboardHeader />

      {/* Unified Compact Clinical Metrics Strip */}
      <section className="metrics-strip" aria-label="Key Clinical Indicators">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            icon={stat.icon}
          />
        ))}
      </section>

      {/* Analytics Grid: Clinical Screening Trends & Assessment Insights */}
      <section className="analytics-grid" aria-label="Clinical Trends and Insights">
        <div className="clinical-panel trends-panel">
          <ScreeningTrends data={screeningTrends} />
        </div>

        <div className="clinical-panel insights-panel">
          <AssessmentInsights stats={summaryStats} />
        </div>
      </section>

      {/* Full-width Recent Assessments Clinical Records */}
      <section aria-label="Recent Assessments">
        <RecentAssessments assessments={recentAssessments} />
      </section>
    </main>
  );
};

export default Dashboard;
