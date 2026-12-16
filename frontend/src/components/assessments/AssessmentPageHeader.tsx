import React from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AssessmentPageHeaderProps {
  title?: string;
  description?: string;
  onNewAssessment?: () => void;
}

export const AssessmentPageHeader: React.FC<AssessmentPageHeaderProps> = ({
  title = 'Assessments',
  description = 'Manage patient speech assessments, acoustic evaluations and screening results.',
  onNewAssessment,
}) => {
  const navigate = useNavigate();

  const handleCreate = () => {
    if (onNewAssessment) {
      onNewAssessment();
    } else {
      navigate('/assessments/new');
    }
  };

  return (
    <header className="assessments-page-header">
      <div className="header-text-group">
        <h1 className="assessments-title">{title}</h1>
        <p className="assessments-subtitle">{description}</p>
      </div>

      <button
        type="button"
        className="btn-new-assessment"
        onClick={handleCreate}
        aria-label="Create New Speech Assessment"
      >
        <Plus size={16} strokeWidth={2.4} />
        <span>New Assessment</span>
      </button>
    </header>
  );
};

export default AssessmentPageHeader;
