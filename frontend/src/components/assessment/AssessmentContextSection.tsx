import React from 'react';
import type { AssessmentInformation, FormErrors } from '../../features/assessments/assessmentTypes';

interface AssessmentContextSectionProps {
  value: AssessmentInformation;
  onChange: (updates: Partial<AssessmentInformation>) => void;
  errors?: FormErrors;
}

export const AssessmentContextSection: React.FC<AssessmentContextSectionProps> = ({
  value,
  onChange,
  errors = {},
}) => {
  const currentLength = value.clinicalNotes ? value.clinicalNotes.length : 0;
  const maxLength = 500;

  return (
    <section className="form-sub-section" aria-label="Assessment Context">
      <div className="section-header-group">
        <h2 className="section-title">Assessment Context</h2>
        <p className="section-subtitle">
          Add identification and relevant observations for this assessment.
        </p>
      </div>

      <div className="space-y-3.5">
        {/* Assessment Reference */}
        <div className="form-field">
          <label htmlFor="assessment-reference" className="field-label">
            Assessment Reference
          </label>
          <input
            id="assessment-reference"
            type="text"
            placeholder="e.g. AS-2026-001"
            value={value.assessmentReference}
            onChange={(e) => onChange({ assessmentReference: e.target.value })}
            className={`form-input font-mono ${errors.assessmentReference ? 'input-error' : ''}`}
            aria-describedby="assessment-ref-helper"
          />
          <span id="assessment-ref-helper" className="field-helper-text">
            Unique session reference for longitudinal tracking
          </span>
        </div>

        {/* Clinical Notes with character counter */}
        <div className="form-field">
          <div className="flex items-center justify-between">
            <label htmlFor="clinical-notes" className="field-label">
              Clinical Notes <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <span
              className={`char-counter-text ${
                currentLength >= maxLength ? 'text-amber-600 font-semibold' : 'text-slate-400'
              }`}
            >
              {currentLength} / {maxLength}
            </span>
          </div>

          <div className="textarea-wrapper">
            <textarea
              id="clinical-notes"
              rows={3}
              maxLength={maxLength}
              value={value.clinicalNotes}
              onChange={(e) => onChange({ clinicalNotes: e.target.value })}
              placeholder="Record relevant observations, assessment context or notes for the clinician..."
              className="form-textarea"
            />
          </div>

          <span className="field-helper-text">
            Observations are preserved in the clinical report dossier and not modified by acoustic models.
          </span>
        </div>
      </div>
    </section>
  );
};

export default AssessmentContextSection;
