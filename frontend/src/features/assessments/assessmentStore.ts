import type { AssessmentDraft, AudioRecording, PatientInformation, AssessmentInformation } from './assessmentTypes';

class AssessmentStore {
  private draft: AssessmentDraft;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.draft = {
      patient: {
        patientId: '',
        childName: '',
        ageYears: null,
        ageMonths: null,
      },
      assessment: {
        assessmentReference: '',
        clinicalNotes: '',
      },
      recordings: [],
    };
  }

  getDraft(): AssessmentDraft {
    return this.draft;
  }

  updatePatient(patient: Partial<PatientInformation>) {
    this.draft.patient = { ...this.draft.patient, ...patient };
    this.notify();
  }

  updateAssessment(assessment: Partial<AssessmentInformation>) {
    this.draft.assessment = { ...this.draft.assessment, ...assessment };
    this.notify();
  }

  setRecordings(recordings: AudioRecording[]) {
    this.draft.recordings = recordings;
    this.notify();
  }

  addRecordings(newRecordings: AudioRecording[]) {
    this.draft.recordings = [...this.draft.recordings, ...newRecordings];
    this.notify();
  }

  removeRecording(id: string) {
    const target = this.draft.recordings.find((r) => r.id === id);
    if (target?.previewUrl && target.previewUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(target.previewUrl);
      } catch {
        // ignore
      }
    }
    this.draft.recordings = this.draft.recordings.filter((r) => r.id !== id);
    this.notify();
  }

  reset() {
    // Revoke object URLs
    this.draft.recordings.forEach((r) => {
      if (r.previewUrl && r.previewUrl.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(r.previewUrl);
        } catch {
          // ignore
        }
      }
    });

    this.draft = {
      patient: {
        patientId: '',
        childName: '',
        ageYears: null,
        ageMonths: null,
      },
      assessment: {
        assessmentReference: '',
        clinicalNotes: '',
      },
      recordings: [],
    };
    this.notify();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }
}

export const assessmentStore = new AssessmentStore();
