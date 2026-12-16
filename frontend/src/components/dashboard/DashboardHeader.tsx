import React from 'react';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DashboardHeaderProps {
  onNewAssessment?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ onNewAssessment }) => {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onNewAssessment) {
      onNewAssessment();
    } else {
      navigate('/assessments/new');
    }
  };

  return (
    <section className="page-heading">
      <h1>Clinical Overview</h1>

      <button
        type="button"
        className="primary-button"
        onClick={handleAction}
        aria-label="Create New Assessment"
      >
        <Plus size={15} strokeWidth={2.4} />
        <span>New Assessment</span>
      </button>
    </section>
  );
};

export default DashboardHeader;
