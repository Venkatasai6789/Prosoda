import React from 'react';
import { SearchX, ClipboardList, Plus, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AssessmentEmptyStateProps {
  type: 'no_records' | 'no_results';
  onClearFilters?: () => void;
}

export const AssessmentEmptyState: React.FC<AssessmentEmptyStateProps> = ({
  type,
  onClearFilters,
}) => {
  const navigate = useNavigate();

  if (type === 'no_results') {
    return (
      <div className="assessment-empty-state" role="status">
        <div className="empty-icon-circle">
          <SearchX size={22} strokeWidth={1.8} />
        </div>
        <h4 className="empty-title">No matching assessments</h4>
        <p className="empty-description">
          No records matched your search query or active filter settings. Try adjusting your search term or clearing filters.
        </p>
        {onClearFilters && (
          <button type="button" className="btn-empty-action" onClick={onClearFilters}>
            <RotateCcw size={13} strokeWidth={2.2} />
            <span>Clear Filters</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="assessment-empty-state" role="status">
      <div className="empty-icon-circle">
        <ClipboardList size={22} strokeWidth={1.8} />
      </div>
      <h4 className="empty-title">No assessments yet</h4>
      <p className="empty-description">
        Create a new assessment to begin collecting patient speech recordings and acoustic screening evaluations.
      </p>
      <button
        type="button"
        className="btn-empty-action btn-primary"
        onClick={() => navigate('/assessments/new')}
      >
        <Plus size={14} strokeWidth={2.4} />
        <span>Create Assessment</span>
      </button>
    </div>
  );
};

export default AssessmentEmptyState;
