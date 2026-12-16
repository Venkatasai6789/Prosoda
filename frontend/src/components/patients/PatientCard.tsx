import React from 'react';
import { UserCheck, Eye, Calendar, Sparkles } from 'lucide-react';
import type { PatientItem } from './types';
import {
  getInitials,
  getAvatarColor,
  getDevelopmentalStage,
  formatAge,
  formatDate,
} from './patientUtils';

interface PatientCardProps {
  patient: PatientItem;
  onStartAssessment: (patient: PatientItem) => void;
  onViewPatient: (patient: PatientItem) => void;
}

export const PatientCard: React.FC<PatientCardProps> = ({
  patient,
  onStartAssessment,
  onViewPatient,
}) => {
  const initials = getInitials(patient.child_name, patient.patient_id);
  const avatarStyle = getAvatarColor(patient.patient_id || patient.child_name || 'PT');
  const stageInfo = getDevelopmentalStage(patient.age_years, patient.age_months);
  const formattedAge = formatAge(patient.age_years, patient.age_months);
  const formattedDate = formatDate(patient.created_at);

  return (
    <div
      className="patient-grid-card"
      onClick={() => onViewPatient(patient)}
      tabIndex={0}
      role="article"
      aria-label={`Patient Card: ${patient.patient_id}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onViewPatient(patient);
      }}
    >
      {/* Top Header */}
      <div className="patient-card-top">
        <div className="patient-card-header-left">
          <div
            className="patient-avatar-circle"
            style={{ backgroundColor: avatarStyle.bg, color: avatarStyle.color }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="patient-name-wrapper">
            <span className={`patient-primary-name ${!patient.child_name ? 'patient-anonymous-name' : ''}`}>
              {patient.child_name || 'Anonymous Record'}
            </span>
            <span className="patient-id-badge">{patient.patient_id}</span>
          </div>
        </div>

        <span className={`developmental-pill ${stageInfo.pillClass}`}>
          {stageInfo.label}
        </span>
      </div>

      {/* Details Grid */}
      <div className="patient-card-details-grid">
        <div className="patient-detail-item">
          <span className="patient-detail-label">Age</span>
          <span className="patient-detail-value">{formattedAge}</span>
        </div>

        <div className="patient-detail-item">
          <span className="patient-detail-label">Enrolled</span>
          <span className="patient-detail-value flex items-center gap-1">
            <Calendar size={12} className="text-slate-400" />
            {formattedDate}
          </span>
        </div>

        <div className="patient-detail-item col-span-2">
          <span className="patient-detail-label">Speech Protocol Baseline</span>
          <span className="patient-detail-value flex items-center gap-1.5 text-emerald-700">
            <Sparkles size={12} className="text-emerald-500" />
            Acoustic Baseline Active
          </span>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="patient-card-actions">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onStartAssessment(patient);
          }}
          className="btn-card-start-assessment"
          aria-label={`Start assessment for ${patient.patient_id}`}
        >
          <UserCheck size={14} strokeWidth={2.2} />
          <span>New Assessment</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onViewPatient(patient);
          }}
          className="btn-card-view-details"
          aria-label={`View details for ${patient.patient_id}`}
          title="View Patient Details"
        >
          <Eye size={14} />
        </button>
      </div>
    </div>
  );
};

export default PatientCard;
