import React from 'react';

export const AssessmentLoadingState: React.FC = () => {
  return (
    <div className="assessment-loading-skeleton" aria-label="Loading clinical records">
      {[1, 2, 3, 4, 5].map((idx) => (
        <div key={idx} className="skeleton-row">
          <div className="skeleton-cell w-28 h-5" />
          <div className="skeleton-cell w-24 h-4" />
          <div className="skeleton-cell w-16 h-4" />
          <div className="skeleton-cell w-20 h-4" />
          <div className="skeleton-cell w-24 h-4" />
          <div className="skeleton-cell w-20 h-6 rounded-full" />
          <div className="skeleton-cell w-12 h-6" />
        </div>
      ))}
    </div>
  );
};

export default AssessmentLoadingState;
