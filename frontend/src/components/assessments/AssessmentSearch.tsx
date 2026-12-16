import React from 'react';
import { Search, X } from 'lucide-react';

interface AssessmentSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const AssessmentSearch: React.FC<AssessmentSearchProps> = ({
  value,
  onChange,
  placeholder = 'Search patient ID, child name or assessment reference...',
  className = '',
}) => {
  return (
    <div className={`assessment-search-wrapper ${className}`}>
      <Search size={15} className="search-icon" strokeWidth={2} />
      <input
        type="text"
        className="assessment-search-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search clinical assessments"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={() => onChange('')}
          aria-label="Clear search query"
        >
          <X size={13} strokeWidth={2.4} />
        </button>
      )}
    </div>
  );
};

export default AssessmentSearch;
