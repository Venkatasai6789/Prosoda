import React from 'react';
import { Filter, RotateCcw, Calendar, UserCheck, ArrowDownUp } from 'lucide-react';
import type {
  AssessmentDateRange,
  AssessmentAgeRange,
  AssessmentSortOption,
} from '../../types/assessment';

interface AssessmentFiltersProps {
  statusFilter: string;
  onStatusChange: (status: string) => void;
  dateRange: AssessmentDateRange;
  onDateRangeChange: (range: AssessmentDateRange) => void;
  ageRange: AssessmentAgeRange;
  onAgeRangeChange: (range: AssessmentAgeRange) => void;
  sortBy: AssessmentSortOption;
  onSortByChange: (sort: AssessmentSortOption) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
}

export const AssessmentFilters: React.FC<AssessmentFiltersProps> = ({
  statusFilter,
  onStatusChange,
  dateRange,
  onDateRangeChange,
  ageRange,
  onAgeRangeChange,
  sortBy,
  onSortByChange,
  isFiltered,
  onClearFilters,
}) => {
  return (
    <div className="assessment-filter-controls">
      {/* Status Filter */}
      <div className="filter-select-group">
        <label htmlFor="filter-status" className="sr-only">
          Status
        </label>
        <div className="select-with-icon">
          <Filter size={13} className="select-icon" />
          <select
            id="filter-status"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="in_review">In Review</option>
            <option value="flagged">Flagged</option>
            <option value="processing">Processing</option>
          </select>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="filter-select-group">
        <label htmlFor="filter-date" className="sr-only">
          Date Range
        </label>
        <div className="select-with-icon">
          <Calendar size={13} className="select-icon" />
          <select
            id="filter-date"
            className="filter-select"
            value={dateRange}
            onChange={(e) => onDateRangeChange(e.target.value as AssessmentDateRange)}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="last_7_days">Last 7 Days</option>
            <option value="last_30_days">Last 30 Days</option>
          </select>
        </div>
      </div>

      {/* Age Group Filter */}
      <div className="filter-select-group">
        <label htmlFor="filter-age" className="sr-only">
          Age Group
        </label>
        <div className="select-with-icon">
          <UserCheck size={13} className="select-icon" />
          <select
            id="filter-age"
            className="filter-select"
            value={ageRange}
            onChange={(e) => onAgeRangeChange(e.target.value as AssessmentAgeRange)}
          >
            <option value="all">All Ages</option>
            <option value="under_4">Under 4 years</option>
            <option value="4_to_6">4 – 6 years</option>
            <option value="7_to_9">7 – 9 years</option>
            <option value="10_plus">10+ years</option>
          </select>
        </div>
      </div>

      {/* Sort By */}
      <div className="filter-select-group">
        <label htmlFor="filter-sort" className="sr-only">
          Sort By
        </label>
        <div className="select-with-icon">
          <ArrowDownUp size={13} className="select-icon" />
          <select
            id="filter-sort"
            className="filter-select"
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as AssessmentSortOption)}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="patient_asc">Patient ID (A → Z)</option>
            <option value="patient_desc">Patient ID (Z → A)</option>
            <option value="ref_asc">Reference (A → Z)</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      {/* Clear Filters Button */}
      {isFiltered && (
        <button
          type="button"
          className="btn-clear-filters"
          onClick={onClearFilters}
          title="Reset all search and dropdown filters"
        >
          <RotateCcw size={12} strokeWidth={2.2} />
          <span>Clear Filters</span>
        </button>
      )}
    </div>
  );
};

export default AssessmentFilters;
