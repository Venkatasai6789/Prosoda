export interface PatientItem {
  id: number;
  patient_id: string;
  child_name?: string;
  age_years: number;
  age_months: number;
  created_at: string;
}

export type AgeBracketFilter = 'all' | 'toddler' | 'early_childhood' | 'school_age';

export type PatientSortOption =
  | 'newest'
  | 'oldest'
  | 'id_asc'
  | 'id_desc'
  | 'name_asc'
  | 'age_asc'
  | 'age_desc';

export type ViewMode = 'table' | 'cards';

export interface PatientCohortStats {
  total: number;
  toddlers: number;         // 2-3 years
  earlyChildhood: number;   // 4-5 years
  schoolAge: number;        // 6+ years
}
