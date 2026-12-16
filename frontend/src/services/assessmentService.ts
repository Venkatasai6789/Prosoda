import type {
  AssessmentRecord,
  AssessmentSummaryStats,
  AssessmentFilterState,
} from '../types/assessment';

// Zero mock records in production flow
const initialAssessmentRecords: AssessmentRecord[] = [];

let assessmentMemoryStore = [...initialAssessmentRecords];

export const assessmentService = {
  getAll(): AssessmentRecord[] {
    return [...assessmentMemoryStore];
  },

  getStats(): AssessmentSummaryStats {
    return {
      total: 0,
      completed: 0,
      pending: 0,
      flagged: 0,
    };
  },

  getById(id: string): AssessmentRecord | undefined {
    return assessmentMemoryStore.find(
      (item) =>
        item.id === id ||
        item.patientId.toLowerCase() === id.toLowerCase() ||
        item.assessmentReference.toLowerCase() === id.toLowerCase()
    );
  },

  deleteAssessment(id: string): boolean {
    const prevLength = assessmentMemoryStore.length;
    assessmentMemoryStore = assessmentMemoryStore.filter((item) => item.id !== id);
    return assessmentMemoryStore.length < prevLength;
  },

  filterAndSort(filters: AssessmentFilterState): {
    paginatedRecords: AssessmentRecord[];
    totalMatching: number;
    totalPages: number;
    allMatchingRecords: AssessmentRecord[];
  } {
    let result = [...assessmentMemoryStore];

    if (filters.statusTab !== 'all') {
      result = result.filter((item) => item.status === filters.statusTab);
    }

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.patientId.toLowerCase().includes(q) ||
          item.assessmentReference.toLowerCase().includes(q) ||
          (item.childName && item.childName.toLowerCase().includes(q))
      );
    }

    const totalMatching = result.length;
    const totalPages = Math.max(1, Math.ceil(totalMatching / filters.pageSize));
    const startIndex = (filters.currentPage - 1) * filters.pageSize;
    const paginatedRecords = result.slice(startIndex, startIndex + filters.pageSize);

    return {
      paginatedRecords,
      totalMatching,
      totalPages,
      allMatchingRecords: result,
    };
  },
};
