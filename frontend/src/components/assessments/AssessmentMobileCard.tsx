import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, FileAudio } from 'lucide-react';
import type { AssessmentRecord } from '../../types/assessment';
import StatusBadge from '../ui/StatusBadge';

interface AssessmentMobileCardProps {
  record: AssessmentRecord;
  onDeleteRequest: (record: AssessmentRecord) => void;
}

export const AssessmentMobileCard: React.FC<AssessmentMobileCardProps> = ({ record }) => {
  const navigate = useNavigate();

  const formattedAge = `${record.ageYears}y ${record.ageMonths}m`;
  const formattedDate = new Date(record.assessmentDate).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });

  const handleCardClick = () => {
    navigate(`/assessments/${record.id}`);
  };

  return (
    <article
      className="assessment-mobile-card"
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      aria-label={`Assessment for patient ${record.patientId}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') handleCardClick();
      }}
    >
      {/* Top Row: Patient ID & Status */}
      <div className="mobile-card-header">
        <div className="mobile-patient-group">
          <span className="mobile-patient-id">{record.patientId}</span>
          {record.childName && (
            <span className="mobile-child-name">{record.childName}</span>
          )}
        </div>
        <StatusBadge status={record.status} />
      </div>

      {/* Details Grid */}
      <div className="mobile-card-details">
        <div className="detail-item">
          <span className="detail-label">Assessment</span>
          <span className="detail-value font-mono">{record.assessmentReference}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Age</span>
          <span className="detail-value">{formattedAge}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formattedDate}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Recordings</span>
          <span className="detail-value flex items-center gap-1.5">
            <FileAudio size={12} className="text-slate-400" />
            {String(record.recordingCount).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="mobile-card-footer">
        <span className="mobile-view-link">
          <span>View Assessment</span>
          <ArrowRight size={13} strokeWidth={2.2} />
        </span>
      </div>
    </article>
  );
};

export default AssessmentMobileCard;
