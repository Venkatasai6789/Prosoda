import React from 'react';
import { UserCheck, Eye, Sparkles } from 'lucide-react';
import type { PatientItem } from './types';
import {
  getInitials,
  getAvatarColor,
  getDevelopmentalStage,
  formatAge,
  formatDate,
} from './patientUtils';

interface PatientTableRowProps {
  patient: PatientItem;
  onStartAssessment: (patient: PatientItem) => void;
  onViewPatient: (patient: PatientItem) => void;
}

export const PatientTableRow: React.FC<PatientTableRowProps> = ({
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
    <tr
      className="patients-table-row"
      onClick={() => onViewPatient(patient)}
      tabIndex={0}
      role="row"
      aria-label={`Patient ${patient.patient_id} - ${patient.child_name || 'Anonymous Record'}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onViewPatient(patient);
      }}
    >
      {/* 1. Patient Profile Cell */}
      <td>
        <div className="patient-profile-cell">
          <div
            className="patient-avatar-circle"
            style={{ backgroundColor: avatarStyle.bg, color: avatarStyle.color }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <div className="patient-name-wrapper">
            {patient.child_name ? (
              <span className="patient-primary-name">{patient.child_name}</span>
            ) : (
              <span className="patient-primary-name patient-anonymous-name">
                Anonymous Record
              </span>
            )}
            <span className="patient-cohort-label">
              <Sparkles size={11} className="text-indigo-400" />
              Pediatric Acoustic Profile
            </span>
          </div>
        </div>
      </td>

      {/* 2. Patient ID */}
      <td>
        <span className="patient-id-badge" title="Collision-safe clinical identifier">
          {patient.patient_id}
        </span>
      </td>

      {/* 3. Age & Stage */}
      <td>
        <div className="age-stage-cell">
          <span className="age-prominent-text">{formattedAge}</span>
          <span className={`developmental-pill ${stageInfo.pillClass}`}>
            {stageInfo.label}
          </span>
        </div>
      </td>

      {/* 4. Acoustic Baseline */}
      <td>
        <span className="baseline-status-pill" title="Acoustic baseline protocol configured">
          <span className="baseline-pulse-dot" />
          <span>Baseline Active</span>
        </span>
      </td>

      {/* 5. Registration Date */}
      <td>
        <span className="date-text">{formattedDate}</span>
      </td>

      {/* 6. Action */}
      <td className="text-right">
        <div className="patient-row-actions">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartAssessment(patient);
            }}
            className="btn-start-assessment-sm"
            title={`Start acoustic speech assessment for ${patient.patient_id}`}
            aria-label={`Start assessment for patient ${patient.patient_id}`}
          >
            <UserCheck size={13} strokeWidth={2.2} />
            <span>New Assessment</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewPatient(patient);
            }}
            className="btn-patient-quickview"
            title="View Patient Acoustic Profile"
            aria-label={`View profile for patient ${patient.patient_id}`}
          >
            <Eye size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
};

export default PatientTableRow;
