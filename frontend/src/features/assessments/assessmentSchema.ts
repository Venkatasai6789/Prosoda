import type { PatientInformation, AssessmentInformation, AudioRecording, FormErrors } from './assessmentTypes';

export function validateAssessmentForm(
  patient: PatientInformation,
  assessment: AssessmentInformation,
  recordings: AudioRecording[]
): { isValid: boolean; errors: FormErrors } {
  const errors: FormErrors = {};

  // Child Name validation
  if (!patient.childName || patient.childName.trim().length === 0) {
    errors.childName = 'Child name is required';
  } else if (patient.childName.trim().length < 2) {
    errors.childName = 'Name must be at least 2 characters';
  }

  // Age (Years) validation
  if (patient.ageYears === null || patient.ageYears === undefined || isNaN(patient.ageYears)) {
    errors.ageYears = 'Age (years) is required';
  } else if (patient.ageYears < 2 || patient.ageYears > 18) {
    errors.ageYears = 'Age must be between 2 and 18 years';
  }

  // Age (Months) validation
  if (patient.ageMonths === null || patient.ageMonths === undefined || isNaN(patient.ageMonths)) {
    errors.ageMonths = 'Age (months) is required';
  } else if (patient.ageMonths < 0 || patient.ageMonths > 11) {
    errors.ageMonths = 'Months must be between 0 and 11';
  }

  // Clinical Notes character limit
  if (assessment.clinicalNotes && assessment.clinicalNotes.length > 500) {
    errors.clinicalNotes = 'Notes must not exceed 500 characters';
  }

  // Recordings validation
  if (recordings.length === 0) {
    errors.recordings = 'At least one audio recording is required';
  } else {
    const invalidCount = recordings.filter((r) => r.status === 'invalid').length;
    if (invalidCount > 0) {
      errors.recordings = 'Please remove or replace invalid audio recordings before continuing';
    }
  }

  const isValid = Object.keys(errors).length === 0;

  return { isValid, errors };
}
