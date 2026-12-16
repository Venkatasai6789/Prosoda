import React, { useMemo } from 'react';
import { useAssessmentFilters } from '../../hooks/useAssessmentFilters';
import AssessmentPageHeader from '../../components/assessments/AssessmentPageHeader';
import AssessmentSummary from '../../components/assessments/AssessmentSummary';
import AssessmentStatusTabs from '../../components/assessments/AssessmentStatusTabs';
import AssessmentSearch from '../../components/assessments/AssessmentSearch';
import AssessmentFilters from '../../components/assessments/AssessmentFilters';
import AssessmentTable from '../../components/assessments/AssessmentTable';
import AssessmentPagination from '../../components/assessments/AssessmentPagination';
export const AssessmentsArchive: React.FC = () => {
  const {
    filters,
    stats,
    records,
    totalMatching,
    totalPages,
    currentPage,
    pageSize,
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
    deleteRecord,
  } = useAssessmentFilters();

  // Compute status tab counts directly from genuine API summary stats
  const tabCounts = useMemo(() => {
    return {
      all: stats.total,
      completed: stats.completed,
      pending: stats.pending,
      in_review: 0,
      flagged: stats.flagged,
    };
  }, [stats]);


  return (
    <main className="dashboard-page assessments-archive-page">
      {/* 1. Page Introduction Header */}
      <AssessmentPageHeader
        title="Assessments"
        description="Manage patient speech assessments, acoustic evaluations and screening results."
      />

      {/* 2. Assessment Summary Metrics Strip */}
      <AssessmentSummary stats={stats} />

      {/* 3. Primary Assessment Workspace Card */}
      <section className="assessments-workspace-card" aria-label="Assessment Records Workspace">
        {/* Workspace Title & Record Count Row */}
        <div className="workspace-header-row">
          <div className="workspace-title-group">
            <h2 className="workspace-title">Assessment Records</h2>
            <p className="workspace-subtitle">
              Search and manage all registered clinical assessments.
            </p>
          </div>
          <div className="records-count-pill" aria-label={`${totalMatching} matching records`}>
            <span>{totalMatching} records</span>
          </div>
        </div>

        {/* Status Navigation Tabs */}
        <AssessmentStatusTabs
          activeTab={filters.statusTab}
          onTabChange={setStatusTab}
          counts={tabCounts}
        />

        {/* Search & Filter Toolbar */}
        <div className="assessments-toolbar">
          <AssessmentSearch
            value={filters.searchQuery}
            onChange={setSearchQuery}
            placeholder="Search patient ID, child name or assessment reference..."
          />

          <AssessmentFilters
            statusFilter={filters.statusFilter}
            onStatusChange={setStatusFilter}
            dateRange={filters.dateRange}
            onDateRangeChange={setDateRange}
            ageRange={filters.ageRange}
            onAgeRangeChange={setAgeRange}
            sortBy={filters.sortBy}
            onSortByChange={setSortBy}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
          />
        </div>

        {/* Assessment Records Table (Desktop/Tablet) and Mobile Cards */}
        <AssessmentTable
          records={records}
          isLoading={isLoading}
          isFiltered={isFiltered}
          onClearFilters={clearFilters}
          onDeleteRecord={deleteRecord}
        />

        {/* Pagination */}
        <AssessmentPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={totalMatching}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>
    </main>
  );
};

export default AssessmentsArchive;
