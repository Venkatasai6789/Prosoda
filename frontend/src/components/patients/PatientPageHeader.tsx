import React from 'react';
import { Plus } from 'lucide-react';

interface PatientPageHeaderProps {
  onNewAssessment: () => void;
}

export const PatientPageHeader: React.FC<PatientPageHeaderProps> = ({ onNewAssessment }) => {
  return (
    <header className="patients-page-header">
      <div className="patients-header-text">
        <h1 className="patients-page-title">Patients Directory</h1>
        <p className="patients-page-subtitle">
          Registered pediatric patients with motor-speech acoustic baselines.
        </p>
      </div>

      <button
        type="button"
        className="btn-new-assessment"
        onClick={onNewAssessment}
        aria-label="Create New Speech Assessment"
      >
        <Plus size={16} strokeWidth={2.4} />
        <span>New Assessment</span>
      </button>
    </header>
  );
};

export default PatientPageHeader;
