import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { assessmentStore } from '../../features/assessments/assessmentStore';

export const DashboardHeader: React.FC = () => {
  const navigate = useNavigate();

  const handleNewAssessment = () => {
    assessmentStore.reset();
    navigate('/assessments/new');
  };

  return (
    <div className="page-heading">
      <div>
        <h1 className="font-display text-[28px] font-extrabold tracking-[-0.03em] text-[#1E293B]">
          Clinical Overview
        </h1>
        <p className="text-[12.5px] text-[#5C6F91] mt-1 font-medium">
          Pediatric motor-speech screening telemetry, acoustic cohorts, and evaluation status.
        </p>
      </div>

      <button
        type="button"
        onClick={handleNewAssessment}
        className="btn-prosoda-primary shrink-0"
      >
        <Plus size={15} strokeWidth={2.4} />
        <span>New Assessment</span>
      </button>
    </div>
  );
};

export default DashboardHeader;
