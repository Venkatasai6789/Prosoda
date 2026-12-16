import React, { useState } from 'react';
import { Copy, Check, Info } from 'lucide-react';
import type { PatientInformation, FormErrors } from '../../features/assessments/assessmentTypes';

interface PatientIdentitySectionProps {
  value: PatientInformation;
  onChange: (updates: Partial<PatientInformation>) => void;
  errors?: FormErrors;
}

export const PatientIdentitySection: React.FC<PatientIdentitySectionProps> = ({
  value,
  onChange,
  errors = {},
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    if (value.patientId) {
      navigator.clipboard?.writeText(value.patientId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Check if age falls outside typical validated CAS normative population (3y0m - 12y0m)
  const isOutsideNormativeAge =
    value.ageYears !== null &&
    (value.ageYears < 3 || value.ageYears > 12 || (value.ageYears === 12 && (value.ageMonths || 0) > 0));

  return (
    <section className="form-sub-section" aria-label="Patient Information">
      <div className="section-header-group">
        <h2 className="section-title">Patient Information</h2>
        <p className="section-subtitle">Identify the child being assessed.</p>
      </div>

      <div className="assessment-fields-grid">
        {/* Read-Only Patient ID with copy action */}
        <div className="form-field">
          <label htmlFor="patient-id" className="field-label">
            Patient ID
          </label>
          <div className="patient-id-badge-container">
            <span id="patient-id" className="patient-id-text font-mono">
              {value.patientId || 'APR-0001'}
            </span>
            <button
              type="button"
              onClick={handleCopyId}
              className="copy-id-button"
              title="Copy Patient ID"
              aria-label="Copy Patient ID to clipboard"
            >
              {copied ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-[11px]">
                  <Check size={13} strokeWidth={2.4} /> Copied
                </span>
              ) : (
                <Copy size={13} strokeWidth={1.8} />
              )}
            </button>
          </div>
          <span className="field-helper-text">
            Automatically generated patient identifier
          </span>
        </div>

        {/* Child Full Name */}
        <div className="form-field">
          <label htmlFor="child-name" className="field-label">
            Child Name <span className="text-indigo-600">*</span>
          </label>
          <input
            id="child-name"
            type="text"
            required
            autoComplete="off"
            value={value.childName}
            onChange={(e) => onChange({ childName: e.target.value })}
            placeholder="Enter child's full name"
            className={`form-input ${errors.childName ? 'input-error' : ''}`}
            aria-invalid={!!errors.childName}
            aria-describedby={errors.childName ? 'child-name-error' : undefined}
          />
          {errors.childName ? (
            <span id="child-name-error" className="field-error-text" role="alert">
              {errors.childName}
            </span>
          ) : (
            <span className="field-helper-text">
              Primary identification for clinical records
            </span>
          )}
        </div>

        {/* Age at Assessment - Unified Connected Input Group */}
        <div className="form-field col-span-full">
          <label className="field-label">
            Age at Assessment <span className="text-indigo-600">*</span>
          </label>

          <div className="age-group-container">
            {/* Years input */}
            <div className="age-segment">
              <input
                id="age-years"
                type="number"
                min={1}
                max={18}
                placeholder="5"
                value={value.ageYears !== null && value.ageYears !== undefined ? value.ageYears : ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : parseInt(e.target.value, 10);
                  onChange({ ageYears: val });
                }}
                className={`age-input ${errors.ageYears ? 'input-error' : ''}`}
                aria-label="Age in years"
              />
              <span className="age-unit-label">years</span>
            </div>

            <div className="age-group-divider" aria-hidden="true" />

            {/* Months input */}
            <div className="age-segment">
              <input
                id="age-months"
                type="number"
                min={0}
                max={11}
                placeholder="0"
                value={value.ageMonths !== null && value.ageMonths !== undefined ? value.ageMonths : ''}
                onChange={(e) => {
                  const val = e.target.value === '' ? null : parseInt(e.target.value, 10);
                  onChange({ ageMonths: val });
                }}
                className={`age-input ${errors.ageMonths ? 'input-error' : ''}`}
                aria-label="Age in months"
              />
              <span className="age-unit-label">months</span>
            </div>
          </div>

          {errors.ageYears || errors.ageMonths ? (
            <span className="field-error-text" role="alert">
              {errors.ageYears || errors.ageMonths}
            </span>
          ) : (
            <span className="field-helper-text">
              Age is required for age-appropriate acoustic reference comparisons.
            </span>
          )}

          {/* Model population compatibility notice */}
          {isOutsideNormativeAge && (
            <div className="age-population-warning" role="note">
              <Info size={14} className="text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Clinical Note:</strong> Pediatric CAS normative acoustic baselines are calibrated primarily for ages 3y 0m – 12y 0m.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PatientIdentitySection;
