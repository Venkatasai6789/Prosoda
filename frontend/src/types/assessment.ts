export type AssessmentStatus =
  | 'completed'
  | 'pending'
  | 'in_review'
  | 'flagged'
  | 'processing'
  | 'failed';

export interface AssessmentRecord {
  id: string;
  patientId: string;
  childName?: string;
  ageYears: number;
  ageMonths: number;
  assessmentReference: string;
  assessmentDate: string; // ISO date string or formatted (e.g. '2026-06-25')
  recordingCount: number;
  status: AssessmentStatus;
  clinicalNotes?: string;
  hasReport?: boolean;
}

export interface AssessmentSummaryStats {
  total: number;
  completed: number;
  pending: number;
  flagged: number;
}

export type AssessmentSortOption =
  | 'newest'
  | 'oldest'
  | 'patient_asc'
  | 'patient_desc'
  | 'ref_asc'
  | 'status';

export type AssessmentDateRange =
  | 'all'
  | 'today'
  | 'last_7_days'
  | 'last_30_days';

export type AssessmentAgeRange =
  | 'all'
  | 'under_4'
  | '4_to_6'
  | '7_to_9'
  | '10_plus';

export interface AssessmentFilterState {
  searchQuery: string;
  statusTab: string; // 'all' | AssessmentStatus
  statusFilter: string; // 'all' | AssessmentStatus
  dateRange: AssessmentDateRange;
  ageRange: AssessmentAgeRange;
  sortBy: AssessmentSortOption;
  currentPage: number;
  pageSize: number;
}
