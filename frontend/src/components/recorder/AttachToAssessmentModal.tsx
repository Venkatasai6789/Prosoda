import React, { useState, useEffect } from 'react';
import { Paperclip, X, Check, Loader2, AlertCircle } from 'lucide-react';
import { assessmentApi, type AssessmentRecordResponse } from '../../services/assessmentApi';
import { deviceApi } from '../../services/deviceApi';

interface AttachToAssessmentModalProps {
  filename: string;
  onClose: () => void;
  onSuccess: (targetAssessmentId: string) => void;
}

export const AttachToAssessmentModal: React.FC<AttachToAssessmentModalProps> = ({
  filename,
  onClose,
  onSuccess,
}) => {
  const [assessments, setAssessments] = useState<AssessmentRecordResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>('');
  const [customFilename, setCustomFilename] = useState<string>(filename);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    assessmentApi
      .listAssessments({ page: 1, pageSize: 50 })
      .then((data) => {
        if (isMounted) {
          setAssessments(data.records);
          if (data.records.length > 0) {
            setSelectedAssessmentId(data.records[0].id);
            // Default custom filename tagged with patient
            const initialRec = data.records[0];
            const cleanChild = (initialRec.child_name || 'Patient').replace(/\s+/g, '_');
            setCustomFilename(`${initialRec.patient_id}_${cleanChild}_${filename}`);
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to load assessments');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [filename]);

  const handleAssessmentChange = (id: string) => {
    setSelectedAssessmentId(id);
    const chosen = assessments.find((a) => a.id === id);
    if (chosen) {
      const cleanChild = (chosen.child_name || 'Patient').replace(/\s+/g, '_');
      setCustomFilename(`${chosen.patient_id}_${cleanChild}_${filename}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAssessmentId || submitting) return;

    setError(null);
    setSubmitting(true);

    try {
      await deviceApi.attachRecording(filename, selectedAssessmentId, customFilename);
      onSuccess(selectedAssessmentId);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to attach audio recording');
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card attach-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="attach-modal-title"
      >
        <div className="modal-header-row">
          <div className="flex items-center gap-2">
            <span className="modal-icon-badge">
              <Paperclip size={15} className="text-indigo-600" />
            </span>
            <h3 id="attach-modal-title" className="modal-title">
              Attach Audio to Clinical Assessment
            </h3>
          </div>
          <button type="button" onClick={onClose} className="modal-close-btn" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <p className="modal-body-text">
          Link <strong>{filename}</strong> directly into an intake queue for automated HuBERT Layer 9 feature extraction and CAS screening.
        </p>

        {error && (
          <div className="modal-alert-box error" role="alert">
            <AlertCircle size={14} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-field">
            <label htmlFor="assessment-select" className="field-label">
              Target Patient Assessment Intake
            </label>
            {loading ? (
              <div className="select-loading-placeholder">
                <Loader2 size={14} className="animate-spin text-slate-400" />
                <span>Loading available patient intakes...</span>
              </div>
            ) : assessments.length === 0 ? (
              <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded">
                No active assessments found. Please register an assessment first.
              </p>
            ) : (
              <select
                id="assessment-select"
                value={selectedAssessmentId}
                onChange={(e) => handleAssessmentChange(e.target.value)}
                className="form-input"
                required
              >
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.patient_id} — {a.child_name || 'Unnamed Child'} ({a.assessment_reference})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="form-field mt-3">
            <label htmlFor="custom-filename-input" className="field-label">
              Clinical File Identifier (on Server)
            </label>
            <input
              id="custom-filename-input"
              type="text"
              value={customFilename}
              onChange={(e) => setCustomFilename(e.target.value)}
              className="form-input"
              required
            />
            <span className="field-helper-text">
              Tagged with patient ID for audit integrity and longitudinal comparison.
            </span>
          </div>

          <div className="modal-footer-btns mt-5">
            <button
              type="button"
              className="btn-modal-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-review-primary"
              disabled={submitting || assessments.length === 0 || !selectedAssessmentId}
            >
              {submitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  <span>Streaming from Board...</span>
                </>
              ) : (
                <>
                  <Check size={14} strokeWidth={2.4} />
                  <span>Attach to Assessment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AttachToAssessmentModal;
