export type AudioValidationStatus = 'validating' | 'valid' | 'warning' | 'invalid';

export interface PatientInformation {
  patientId: string;
  childName: string;
  ageYears: number | null;
  ageMonths: number | null;
}

export interface AssessmentInformation {
  assessmentReference: string;
  clinicalNotes: string;
}

export interface AudioRecording {
  id: string;
  file?: File;
  fileName: string;
  duration: number | null;
  fileSize: number;
  mimeType: string;
  status: AudioValidationStatus;
  errorMessage?: string;
  previewUrl?: string;
  peaks?: number[];
}

export interface AssessmentDraft {
  patient: PatientInformation;
  assessment: AssessmentInformation;
  recordings: AudioRecording[];
}

export interface FormErrors {
  patientId?: string;
  childName?: string;
  ageYears?: string;
  ageMonths?: string;
  assessmentReference?: string;
  clinicalNotes?: string;
  recordings?: string;
}
