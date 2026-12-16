import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { List, LayoutGrid } from 'lucide-react';
import { apiClient } from '../services/apiClient';
import { assessmentStore } from '../features/assessments/assessmentStore';
import type {
  PatientItem,
  AgeBracketFilter,
  PatientSortOption,
  ViewMode,
  PatientCohortStats,
} from '../components/patients/types';
import PatientPageHeader from '../components/patients/PatientPageHeader';
import PatientSummaryStrip from '../components/patients/PatientSummaryStrip';
import PatientFilters from '../components/patients/PatientFilters';
import PatientTable from '../components/patients/PatientTable';
import PatientCardGrid from '../components/patients/PatientCardGrid';
import PatientPagination from '../components/patients/PatientPagination';
import PatientQuickViewModal from '../components/patients/PatientQuickViewModal';
import PatientEmptyState from '../components/patients/PatientEmptyState';
import PatientLoadingState from '../components/patients/PatientLoadingState';

export const Patients: React.FC = () => {
  const navigate = useNavigate();

  // Data State
  const [patients, setPatients] = useState<PatientItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [ageBracket, setAgeBracket] = useState<AgeBracketFilter>('all');
  const [sortBy, setSortBy] = useState<PatientSortOption>('newest');

  // Presentation State
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selectedPatient, setSelectedPatient] = useState<PatientItem | null>(null);

  // Fetch patient records from verified FastAPI backend
  useEffect(() => {
    let active = true;

    apiClient
      .get<PatientItem[]>('/api/v1/patients', {
        params: {
          search: search.trim() || undefined,
          limit: 200,
        },
      })
      .then((res) => {
        if (!active) return;
        setPatients(res.data || []);
        setIsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        console.warn('Unable to fetch patients:', err);
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search]);

  // Compute Overall Cohort Metrics across all registered patients
  const cohortStats: PatientCohortStats = useMemo(() => {
    let toddlers = 0;
    let earlyChildhood = 0;
    let schoolAge = 0;

    patients.forEach((p) => {
      const totalMonths = (p.age_years || 0) * 12 + (p.age_months || 0);
      if (totalMonths < 48) {
        toddlers += 1;
      } else if (totalMonths < 72) {
        earlyChildhood += 1;
      } else {
        schoolAge += 1;
      }
    });

    return {
      total: patients.length,
      toddlers,
      earlyChildhood,
      schoolAge,
    };
  }, [patients]);

  // Filter & Sort patients
  const filteredAndSortedPatients = useMemo(() => {
    let result = [...patients];

    // Age Bracket Filter
    if (ageBracket !== 'all') {
      result = result.filter((p) => {
        const totalMonths = (p.age_years || 0) * 12 + (p.age_months || 0);
        if (ageBracket === 'toddler') return totalMonths < 48;
        if (ageBracket === 'early_childhood') return totalMonths >= 48 && totalMonths < 72;
        if (ageBracket === 'school_age') return totalMonths >= 72;
        return true;
      });
    }

    // Sort Options
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      if (sortBy === 'id_asc') {
        return a.patient_id.localeCompare(b.patient_id);
      }
      if (sortBy === 'id_desc') {
        return b.patient_id.localeCompare(a.patient_id);
      }
      if (sortBy === 'name_asc') {
        const nameA = a.child_name || '';
        const nameB = b.child_name || '';
        return nameA.localeCompare(nameB);
      }
      if (sortBy === 'age_asc') {
        const mA = (a.age_years || 0) * 12 + (a.age_months || 0);
        const mB = (b.age_years || 0) * 12 + (b.age_months || 0);
        return mA - mB;
      }
      if (sortBy === 'age_desc') {
        const mA = (a.age_years || 0) * 12 + (a.age_months || 0);
        const mB = (b.age_years || 0) * 12 + (b.age_months || 0);
        return mB - mA;
      }
      return 0;
    });

    return result;
  }, [patients, ageBracket, sortBy]);

  // Handlers with page resets
  const handleSearchChange = (value: string) => {
    setIsLoading(true);
    setSearch(value);
    setCurrentPage(1);
  };

  const handleAgeBracketChange = (value: AgeBracketFilter) => {
    setAgeBracket(value);
    setCurrentPage(1);
  };

  const handleSortByChange = (value: PatientSortOption) => {
    setSortBy(value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalMatching = filteredAndSortedPatients.length;
  const totalPages = Math.ceil(totalMatching / pageSize) || 1;
  const paginatedPatients = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredAndSortedPatients.slice(startIndex, startIndex + pageSize);
  }, [filteredAndSortedPatients, currentPage, pageSize]);

  // Actions
  const handleNewAssessment = () => {
    assessmentStore.reset();
    navigate('/assessments/new');
  };

  const handleStartAssessmentForPatient = (p: PatientItem) => {
    assessmentStore.reset();
    assessmentStore.updatePatient({
      patientId: p.patient_id,
      childName: p.child_name || '',
      ageYears: p.age_years,
      ageMonths: p.age_months,
    });
    navigate('/assessments/new');
  };

  const isFiltered = Boolean(search.trim()) || ageBracket !== 'all' || sortBy !== 'newest';

  const handleClearFilters = () => {
    setSearch('');
    setAgeBracket('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  return (
    <main className="dashboard-page patients-page max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-5">
      {/* 1. Page Introduction Header */}
      <PatientPageHeader onNewAssessment={handleNewAssessment} />

      {/* 2. Pediatric Cohort Summary Metric Strip */}
      <PatientSummaryStrip stats={cohortStats} />

      {/* 3. Primary Patients Workspace Card */}
      <section className="patients-workspace-card" aria-label="Patient Records Workspace">
        {/* Workspace Title & Controls */}
        <div className="patients-workspace-header">
          <div className="patients-workspace-title-group">
            <h2 className="patients-workspace-title">Registered Pediatric Cohort</h2>
            <p className="patients-workspace-subtitle">
              Search, filter, and initiate motor-speech acoustic evaluations.
            </p>
          </div>

          <div className="patients-workspace-controls">
            {/* Record Count Badge */}
            <div className="records-count-pill" aria-label={`${totalMatching} matching patient records`}>
              <span>{totalMatching} {totalMatching === 1 ? 'patient' : 'patients'}</span>
            </div>

            {/* View Mode Toggle (Table / Card Grid) */}
            <div className="view-mode-toggle" role="radiogroup" aria-label="Directory view style">
              <button
                type="button"
                className={`view-mode-button ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                aria-label="Table View"
                aria-checked={viewMode === 'table'}
                role="radio"
              >
                <List size={14} />
                <span>Table</span>
              </button>

              <button
                type="button"
                className={`view-mode-button ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
                aria-label="Cards Grid View"
                aria-checked={viewMode === 'cards'}
                role="radio"
              >
                <LayoutGrid size={13} />
                <span>Cards</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4. Search and Filter Controls Toolbar */}
        <PatientFilters
          searchQuery={search}
          onSearchChange={handleSearchChange}
          ageBracket={ageBracket}
          onAgeBracketChange={handleAgeBracketChange}
          sortBy={sortBy}
          onSortByChange={handleSortByChange}
          isFiltered={isFiltered}
          onClearFilters={handleClearFilters}
        />

        {/* 5. Directory Content: Table or Cards or Empty/Loading States */}
        {isLoading ? (
          <PatientLoadingState viewMode={viewMode} />
        ) : patients.length === 0 ? (
          <PatientEmptyState
            type="no_records"
            onRegisterFirst={handleNewAssessment}
          />
        ) : filteredAndSortedPatients.length === 0 ? (
          <PatientEmptyState
            type="no_results"
            onClearFilters={handleClearFilters}
          />
        ) : viewMode === 'table' ? (
          <PatientTable
            patients={paginatedPatients}
            onStartAssessment={handleStartAssessmentForPatient}
            onViewPatient={(p) => setSelectedPatient(p)}
          />
        ) : (
          <PatientCardGrid
            patients={paginatedPatients}
            onStartAssessment={handleStartAssessmentForPatient}
            onViewPatient={(p) => setSelectedPatient(p)}
          />
        )}

        {/* 6. Pagination Bar */}
        {!isLoading && filteredAndSortedPatients.length > 0 && (
          <PatientPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalRecords={totalMatching}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </section>

      {/* 7. Patient Profile Quick View Modal */}
      <PatientQuickViewModal
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onStartAssessment={handleStartAssessmentForPatient}
      />
    </main>
  );
};

export default Patients;
