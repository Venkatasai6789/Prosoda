import { useState, useMemo, useCallback, useEffect } from 'react';
import type {
  AssessmentFilterState,
  AssessmentSortOption,
  AssessmentDateRange,
  AssessmentAgeRange,
  AssessmentRecord,
} from '../types/assessment';
import { assessmentApi } from '../services/assessmentApi';

const initialFilters: AssessmentFilterState = {
  searchQuery: '',
  statusTab: 'all',
  statusFilter: 'all',
  dateRange: 'all',
  ageRange: 'all',
  sortBy: 'newest',
  currentPage: 1,
  pageSize: 8,
};

const defaultStats = { total: 0, completed: 0, pending: 0, flagged: 0 };

export function useAssessmentFilters() {
  const [filters, setFilters] = useState<AssessmentFilterState>(initialFilters);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [apiRecords, setApiRecords] = useState<AssessmentRecord[] | null>(null);
  const [apiStats, setApiStats] = useState<{ total: number; completed: number; pending: number; flagged: number } | null>(null);
  const [apiTotalMatching, setApiTotalMatching] = useState<number | null>(null);
  const [apiTotalPages, setApiTotalPages] = useState<number | null>(null);

  // Fetch from FastAPI backend
  useEffect(() => {
    let active = true;

    const statusParam = filters.statusTab !== 'all' ? filters.statusTab : undefined;
    assessmentApi
      .listAssessments({
        status: statusParam,
        search: filters.searchQuery || undefined,
        page: filters.currentPage,
        pageSize: filters.pageSize,
      })
      .then((data) => {
        if (!active) return;
        const converted: AssessmentRecord[] = data.records.map((r) => ({
          id: r.id,
          patientId: r.patient_id,
          childName: r.child_name,
          ageYears: r.age_years,
          ageMonths: r.age_months,
          assessmentReference: r.assessment_reference,
          assessmentDate: r.assessment_date,
          recordingCount: r.recording_count,
          status: r.status as any,
          clinicalNotes: r.clinical_notes,
          hasReport: r.has_report,
        }));
        setApiRecords(converted);
        setApiStats(data.stats);
        setApiTotalMatching(data.total_matching);
        setApiTotalPages(data.total_pages);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.warn('API fetch failed:', err);
        setApiRecords([]);
        setApiStats(defaultStats);
        setApiTotalMatching(0);
        setApiTotalPages(1);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters.statusTab, filters.searchQuery, filters.currentPage, filters.pageSize, refreshTrigger]);

  const stats = apiStats || defaultStats;
  const records = apiRecords || [];
  const totalMatching = apiTotalMatching ?? 0;
  const totalPages = apiTotalPages ?? 1;

  const setSearchQuery = useCallback((query: string) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      searchQuery: query,
      currentPage: 1,
    }));
  }, []);

  const setStatusTab = useCallback((tab: string) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      statusTab: tab,
      statusFilter: 'all',
      currentPage: 1,
    }));
  }, []);

  const setStatusFilter = useCallback((status: string) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      statusFilter: status,
      currentPage: 1,
    }));
  }, []);

  const setDateRange = useCallback((range: AssessmentDateRange) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      dateRange: range,
      currentPage: 1,
    }));
  }, []);

  const setAgeRange = useCallback((range: AssessmentAgeRange) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      ageRange: range,
      currentPage: 1,
    }));
  }, []);

  const setSortBy = useCallback((sortBy: AssessmentSortOption) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      sortBy,
      currentPage: 1,
    }));
  }, []);

  const setPage = useCallback((page: number) => {
    setIsLoading(true);
    setFilters((prev) => ({
      ...prev,
      currentPage: page,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters((prev) => ({
      ...initialFilters,
      statusTab: prev.statusTab,
      searchQuery: '',
      statusFilter: 'all',
      dateRange: 'all',
      ageRange: 'all',
      sortBy: 'newest',
      currentPage: 1,
    }));
  }, []);

  const resetAll = useCallback(() => {
    setFilters(initialFilters);
  }, []);

  const isFiltered = useMemo(() => {
    return (
      filters.searchQuery.trim() !== '' ||
      filters.statusFilter !== 'all' ||
      filters.dateRange !== 'all' ||
      filters.ageRange !== 'all' ||
      filters.statusTab !== 'all'
    );
  }, [filters]);

  const refreshData = useCallback(() => {
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  const deleteRecord = useCallback(
    async (id: string) => {
      try {
        await assessmentApi.deleteAssessment(id);
      } catch (err) {
        console.error('Failed to delete assessment:', err);
      }
      setRefreshTrigger((prev) => prev + 1);
      return true;
    },
    []
  );

  return {
    filters,
    stats,
    records,
    allMatchingRecords: records,
    totalMatching,
    totalPages,
    currentPage: filters.currentPage,
    pageSize: filters.pageSize,
    isLoading,
    isFiltered,
    setSearchQuery,
    setStatusTab,
    setStatusFilter,
    setDateRange,
    setAgeRange,
    setSortBy,
    setPage,
    clearFilters,
    resetAll,
    refreshData,
    deleteRecord,
  };
}
