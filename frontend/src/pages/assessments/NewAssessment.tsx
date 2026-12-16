import React, { useState, useEffect, useTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';

import AssessmentStepper from '../../components/assessment/AssessmentStepper';
import PatientIdentitySection from '../../components/assessment/PatientIdentitySection';
import AssessmentContextSection from '../../components/assessment/AssessmentContextSection';
import SpeechRecordingWorkspace from '../../components/assessment/SpeechRecordingWorkspace';

import { assessmentStore } from '../../features/assessments/assessmentStore';
import { validateAssessmentForm } from '../../features/assessments/assessmentSchema';
import { assessmentApi } from '../../services/assessmentApi';
import type { AudioRecording, FormErrors } from '../../features/assessments/assessmentTypes';

export const NewAssessment: React.FC = () => {
  const navigate = useNavigate();
  const [, startTransition] = useTransition();

  const [draft, setDraft] = useState(() => assessmentStore.getDraft());
  const [errors, setErrors] = useState<FormErrors>({});
  const [showDiscardModal, setShowDiscardModal] = useState(false);
  const [touched, setTouched] = useState(false);

  // Auto-fetch next dynamic server-side Patient ID if not yet assigned
  useEffect(() => {
    if (!draft.patient.patientId) {
      assessmentApi
        .getNextPatientId()
        .then((nextId) => {
          assessmentStore.updatePatient({ patientId: nextId });
        })
        .catch(() => {
          assessmentStore.updatePatient({ patientId: 'APR-0001' });
        });
    }
  }, [draft.patient.patientId]);

  // Subscribe to assessmentStore
  useEffect(() => {
    const unsubscribe = assessmentStore.subscribe(() => {
      setDraft({ ...assessmentStore.getDraft() });
    });
    return unsubscribe;
  }, []);

  const handlePatientChange = (updates: Partial<typeof draft.patient>) => {
    setTouched(true);
    assessmentStore.updatePatient(updates);
    if (errors.childName && updates.childName !== undefined) {
      setErrors((prev) => ({ ...prev, childName: undefined }));
    }
    if (errors.ageYears && updates.ageYears !== undefined) {
      setErrors((prev) => ({ ...prev, ageYears: undefined }));
    }
    if (errors.ageMonths && updates.ageMonths !== undefined) {
      setErrors((prev) => ({ ...prev, ageMonths: undefined }));
    }
  };

  const handleAssessmentChange = (updates: Partial<typeof draft.assessment>) => {
    setTouched(true);
    assessmentStore.updateAssessment(updates);
    if (errors.assessmentReference && updates.assessmentReference !== undefined) {
      setErrors((prev) => ({ ...prev, assessmentReference: undefined }));
    }
    if (errors.clinicalNotes && updates.clinicalNotes !== undefined) {
      setErrors((prev) => ({ ...prev, clinicalNotes: undefined }));
    }
  };

  const handleAddRecordings = (newRecordings: AudioRecording[]) => {
    setTouched(true);
    assessmentStore.addRecordings(newRecordings);
    if (errors.recordings) {
      setErrors((prev) => ({ ...prev, recordings: undefined }));
    }
  };

  const handleRemoveRecording = (id: string) => {
    setTouched(true);
    assessmentStore.removeRecording(id);
  };

  const handleReplaceRecording = (id: string, newRecording: AudioRecording) => {
    setTouched(true);
    const updated = draft.recordings.map((r) => (r.id === id ? newRecording : r));
    assessmentStore.setRecordings(updated);
  };

  const handleContinue = () => {
    const { isValid, errors: validationErrors } = validateAssessmentForm(
      draft.patient,
      draft.assessment,
      draft.recordings
    );

    if (!isValid) {
      setErrors(validationErrors);

      // Focus first invalid element
      if (validationErrors.childName) {
        document.getElementById('child-name')?.focus();
      } else if (validationErrors.ageYears) {
        document.getElementById('age-years')?.focus();
      } else if (validationErrors.ageMonths) {
        document.getElementById('age-months')?.focus();
      }
      return;
    }

    startTransition(() => {
      navigate('/assessments/review');
    });
  };

  const handleCancel = () => {
    const isDirty =
      touched ||
      draft.patient.childName.trim().length > 0 ||
      draft.assessment.clinicalNotes.trim().length > 0 ||
      draft.patient.ageYears !== null;

    if (isDirty) {
      setShowDiscardModal(true);
    } else {
      navigate('/assessments');
    }
  };

  const confirmDiscard = () => {
    setShowDiscardModal(false);
    assessmentStore.reset();
    navigate('/assessments');
  };

  return (
    <main className="assessment-workspace-page">
      {/* Top Breadcrumb / Return Navigation */}
      <div className="workspace-top-bar">
        <button
          type="button"
          onClick={handleCancel}
          className="back-nav-btn"
          aria-label="Back to Assessments Archive"
        >
          <ArrowLeft size={13} strokeWidth={2} />
          <span>Assessments Archive</span>
        </button>
      </div>

      {/* Page Heading & Stepper Row */}
      <div className="assessment-heading-row">
        <div className="heading-title-group">
          <h1>New Assessment</h1>
          <p className="heading-description">
            Register patient details and prepare speech recordings for acoustic evaluation.
          </p>
        </div>

        <AssessmentStepper currentStep={1} />
      </div>

      {/* Recordings Error Banner if validation fails */}
      {errors.recordings && (
        <div className="validation-alert-banner" role="alert">
          <AlertCircle size={15} className="text-rose-500 shrink-0" />
          <span>{errors.recordings}</span>
        </div>
      )}

      {/* Two-Column Clinical Workspace Grid */}
      <div className="assessment-two-col-grid">
        {/* Left Column: Patient Profile & Assessment Context */}
        <div className="workspace-column-left">
          <div className="clinical-workspace-card">
            <PatientIdentitySection
              value={draft.patient}
              onChange={handlePatientChange}
              errors={errors}
            />

            <div className="clinical-section-divider" aria-hidden="true" />

            <AssessmentContextSection
              value={draft.assessment}
              onChange={handleAssessmentChange}
              errors={errors}
            />
          </div>
        </div>

        {/* Right Column: Speech Recordings Workspace */}
        <div className="workspace-column-right">
          <div className="clinical-workspace-card h-full">
            <SpeechRecordingWorkspace
              recordings={draft.recordings}
              onAddRecordings={handleAddRecordings}
              onRemoveRecording={handleRemoveRecording}
              onReplaceRecording={handleReplaceRecording}
            />
          </div>
        </div>
      </div>

      {/* Bottom Footer Actions */}
      <div className="assessment-footer-actions">
        <button
          type="button"
          className="btn-cancel"
          onClick={handleCancel}
          aria-label="Cancel assessment"
        >
          Cancel
        </button>

        <button
          type="button"
          className="btn-review-primary"
          onClick={handleContinue}
          aria-label="Review Assessment"
        >
          <span>Review Assessment</span>
          <ArrowRight size={14} strokeWidth={2.4} />
        </button>
      </div>

      {/* Discard Confirmation Modal */}
      {showDiscardModal && (
        <div className="modal-backdrop" onClick={() => setShowDiscardModal(false)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <h3 className="modal-title">Discard Assessment Changes?</h3>
            <p className="modal-body-text">
              You have entered patient information or uploaded recordings. Discarding will clear this intake session.
            </p>
            <div className="modal-footer-btns">
              <button
                type="button"
                className="btn-modal-secondary"
                onClick={() => setShowDiscardModal(false)}
              >
                Keep Editing
              </button>
              <button
                type="button"
                className="btn-modal-danger"
                onClick={confirmDiscard}
              >
                Discard & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default NewAssessment;
