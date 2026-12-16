import React from 'react';
import { Search, X, Filter, ArrowUpDown, RotateCcw } from 'lucide-react';
import type { AgeBracketFilter, PatientSortOption } from './types';

interface PatientFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  ageBracket: AgeBracketFilter;
  onAgeBracketChange: (value: AgeBracketFilter) => void;
  sortBy: PatientSortOption;
  onSortByChange: (value: PatientSortOption) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
}

export const PatientFilters: React.FC<PatientFiltersProps> = ({
  searchQuery,
  onSearchChange,
  ageBracket,
  onAgeBracketChange,
  sortBy,
  onSortByChange,
  isFiltered,
  onClearFilters,
}) => {
  return (
    <div className="patients-toolbar" role="search" aria-label="Search and filter patient records">
      {/* Search Input */}
      <div className="patients-search-wrapper">
        <Search size={15} className="patients-search-icon" aria-hidden="true" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by Patient ID (APR-xxxx) or Child Name..."
          className="patients-search-input"
          aria-label="Search patients"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="patients-search-clear"
            aria-label="Clear search input"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Filter and Sort Dropdowns */}
      <div className="patients-filter-group">
        {/* Age Bracket Filter */}
        <div className="patients-select-wrapper">
          <Filter size={13} className="patients-select-icon" aria-hidden="true" />
          <select
            value={ageBracket}
            onChange={(e) => onAgeBracketChange(e.target.value as AgeBracketFilter)}
            className="patients-filter-select"
            aria-label="Filter by age bracket"
          >
            <option value="all">All Developmental Ages</option>
            <option value="toddler">Toddlers (2–3 years)</option>
            <option value="early_childhood">Early Childhood (4–5 years)</option>
            <option value="school_age">School Age (6+ years)</option>
          </select>
        </div>

        {/* Sort By Filter */}
        <div className="patients-select-wrapper">
          <ArrowUpDown size={13} className="patients-select-icon" aria-hidden="true" />
          <select
            value={sortBy}
            onChange={(e) => onSortByChange(e.target.value as PatientSortOption)}
            className="patients-filter-select"
            aria-label="Sort patient records"
          >
            <option value="newest">Registration Date: Newest First</option>
            <option value="oldest">Registration Date: Oldest First</option>
            <option value="id_asc">Patient ID: Ascending (APR-0001)</option>
            <option value="id_desc">Patient ID: Descending</option>
            <option value="name_asc">Child Name: A to Z</option>
            <option value="age_asc">Age: Youngest First</option>
            <option value="age_desc">Age: Oldest First</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onClearFilters}
            className="patients-btn-clear-filters"
            aria-label="Clear active filters"
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default PatientFilters;
