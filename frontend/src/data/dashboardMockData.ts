import type { DashboardData, ScreeningTrendPoint, RecentAssessment } from '../types/dashboard';

export const screeningTrendData: ScreeningTrendPoint[] = [];

export const recentAssessmentsData: RecentAssessment[] = [];

export const dashboardOverviewData: DashboardData = {
  stats: [
    { label: 'Total Assessments', value: '0', icon: 'fileText' },
    { label: 'Completed', value: '0', icon: 'checkCircle' },
    { label: 'Pending Review', value: '0', icon: 'clock' },
    { label: 'Flagged for Follow-up', value: '0', icon: 'alertTriangle' },
  ],
  screeningTrends: screeningTrendData,
  insights: [
    {
      id: 'insight-1',
      value: '—',
      label: 'Assessments completed',
      icon: 'Activity',
    },
    {
      id: 'insight-2',
      value: '—',
      label: 'Flagged for detailed clinical review',
      icon: 'ChartNoAxesColumnIncreasing',
    },
  ],
  recentAssessments: recentAssessmentsData,
};

