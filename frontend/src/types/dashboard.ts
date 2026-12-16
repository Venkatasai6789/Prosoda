export interface StatCardData {
  label: string;
  value: string | number;
  icon: string;
  change?: string;
}

export interface ScreeningTrendPoint {
  month: string;
  completed: number;
  elevated: number;
  isCurrent?: boolean;
}

export interface AssessmentInsightItem {
  id: string;
  value: string;
  label: string;
  icon: string;
}

export type StatItem = StatCardData;

export type AssessmentStatus = 'Completed' | 'Pending' | 'In Review' | 'Flagged';

export interface RecentAssessment {
  id: string;
  name: string;
  age: string;
  reference: string;
  date: string;
  status: AssessmentStatus;
}

export interface DashboardData {
  stats: StatCardData[];
  screeningTrends: ScreeningTrendPoint[];
  insights: AssessmentInsightItem[];
  recentAssessments: RecentAssessment[];
}
