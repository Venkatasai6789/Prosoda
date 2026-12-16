import React from 'react';
import { X, UserCheck, Calendar, CheckCircle2, Mic } from 'lucide-react';
import type { PatientItem } from './types';
import {
  getInitials,
  getAvatarColor,
  getDevelopmentalStage,
  formatAge,
  formatDate,
} from './patientUtils';

interface PatientQuickViewModalProps {
  patient: PatientItem | null;
  onClose: () => void;
  onStartAssessment: (patient: PatientItem) => void;
}

export const PatientQuickViewModal: React.FC<PatientQuickViewModalProps> = ({
  patient,
  onClose,
  onStartAssessment,
}) => {
  if (!patient) return null;

  const initials = getInitials(patient.child_name, patient.patient_id);
  const avatarStyle = getAvatarColor(patient.patient_id || patient.child_name || 'PT');
  const stageInfo = getDevelopmentalStage(patient.age_years, patient.age_months);
  const formattedAge = formatAge(patient.age_years, patient.age_months);
  const formattedDate = formatDate(patient.created_at);

  return (
    <div
      className="patient-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="patient-modal-title"
      onClick={onClose}
    >
      <div
        className="patient-modal-content"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="patient-modal-header">
          <div className="patient-modal-title-group">
            <div
              className="patient-avatar-circle"
              style={{
                backgroundColor: avatarStyle.bg,
                color: avatarStyle.color,
                width: 44,
                height: 44,
                fontSize: 15,
              }}
              aria-hidden="true"
            >
              {initials}
            </div>
            <div>
              <h2 id="patient-modal-title" className="text-base font-bold text-slate-900 leading-tight">
                {patient.child_name || 'Anonymous Patient Record'}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="patient-id-badge">{patient.patient_id}</span>
                <span className={`developmental-pill ${stageInfo.pillClass}`}>
                  {stageInfo.label}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="patient-modal-close"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="patient-modal-body">
          {/* Clinical Profile Meta */}
          <div>
            <h3 className="patient-modal-section-title">Clinical Profile & Demographics</h3>
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Chronological Age
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  {formattedAge} ({patient.age_years} years, {patient.age_months} months)
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Registration Date
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 flex items-center gap-1">
                  <Calendar size={13} className="text-slate-400" />
                  {formattedDate}
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Diagnostic Target
                </span>
                <span className="text-xs font-bold text-slate-800 mt-0.5 block">
                  Childhood Apraxia of Speech (CAS)
                </span>
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                  Acoustic Pipeline
                </span>
                <span className="text-xs font-bold text-emerald-700 mt-0.5 flex items-center gap-1">
                  <CheckCircle2 size={13} className="text-emerald-500" />
                  HuBERT L9 + openSMILE
                </span>
              </div>
            </div>
          </div>

          {/* Motor-Speech Protocol Readiness */}
          <div>
            <h3 className="patient-modal-section-title">Motor-Speech Evaluation Protocol</h3>
            <div className="protocol-task-list">
              <div className="protocol-task-item">
                <Mic size={15} className="text-indigo-600 flex-shrink-0" />
                <span>Diadochokinetic (DDK) Syllable Repetitions (/pa-ta-ka/)</span>
                <span className="protocol-badge-ready">Ready</span>
              </div>
              <div className="protocol-task-item">
                <Mic size={15} className="text-indigo-600 flex-shrink-0" />
                <span>Sustained Vowel Phonation & Formant Stability (/a/, /i/)</span>
                <span className="protocol-badge-ready">Ready</span>
              </div>
              <div className="protocol-task-item">
                <Mic size={15} className="text-indigo-600 flex-shrink-0" />
                <span>Polysyllabic Words & Stress Inconsistency Analysis</span>
                <span className="protocol-badge-ready">Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="patient-modal-footer">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onStartAssessment(patient);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#5145E8] hover:bg-[#4335CE] text-white text-xs font-bold transition shadow-xs"
          >
            <UserCheck size={14} strokeWidth={2.4} />
            <span>Launch New Assessment</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PatientQuickViewModal;
