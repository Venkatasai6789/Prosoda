import { apiClient, API_BASE_URL } from './apiClient';

export interface PatientPayload {
  child_name?: string;
  age_years: number;
  age_months: number;
  patient_id?: string;
}

export interface AssessmentCreatePayload {
  child_name?: string;
  age_years: number;
  age_months: number;
  patient_id?: string;
  assessment_reference?: string;
  clinical_notes?: string;
}

export interface AssessmentSummaryStats {
  total: number;
  completed: number;
  pending: number;
  flagged: number;
}

export interface AssessmentRecordResponse {
  id: string;
  patient_id: string;
  child_name?: string;
  age_years: number;
  age_months: number;
  assessment_reference: string;
  assessment_date: string;
  recording_count: number;
  status: string;
  clinical_notes?: string;
  has_report: boolean;
  mean_score?: number;
  risk_label?: string;
}

export interface AssessmentListResponse {
  records: AssessmentRecordResponse[];
  total_matching: number;
  page: number;
  total_pages: number;
  stats: AssessmentSummaryStats;
}

export interface RecordingResponse {
  recording_id: string;
  assessment_id: string;
  original_filename: string;
  duration: number;
  file_size: number;
  sample_rate: number;
  channels: number;
  validation_status: string;
  processing_status: string;
  prediction_score?: number;
  classification?: string;
  error_message?: string;
  created_at: string;
}

export interface AssessmentDetailResponse extends AssessmentRecordResponse {
  recordings: RecordingResponse[];
  token_inconsistency?: number;
  action_text?: string;
  completed_at?: string;
}

export interface UtteranceResultItem {
  recording_id: string;
  audio_file: string;
  duration: number;
  prediction_score?: number;
  classification?: string;
  status: string;
}

export interface AssessmentResultsResponse {
  assessment_id: string;
  assessment_reference: string;
  patient_id: string;
  child_name?: string;
  age_formatted: string;
  assessment_date: string;
  status: string;
  mean_score?: number;
  median_score?: number;
  min_score?: number;
  max_score?: number;
  token_inconsistency?: number;
  risk_label?: string;
  action_text?: string;
  utterances_evaluated: number;
  acoustic_profile?: Record<string, Record<string, number>>;
  td_baselines: Record<string, Record<string, number>>;
  utterance_results: UtteranceResultItem[];
}

export interface AudioAnalysisResponse {
  recording_id: string;
  assessment_id: string;
  original_filename: string;
  duration: number;
  sample_rate: number;
  prediction_score?: number;
  classification?: string;
  waveform: {
    time: number[];
    amplitude: number[];
    total_samples: number;
  };
  spectrogram: {
    times: number[];
    frequencies: number[];
    db_matrix: number[][];
    n_mels: number;
    fmax: number;
  };
  pitch_contour: {
    times: number[];
    f0_hz: (number | null)[];
  };
  acoustic_features: {
    f0_mean_hz?: number;
    f0_sd_hz?: number;
    jitter_pct?: number;
    shimmer_db?: number;
    hnr_db?: number;
    f1_mean_hz?: number;
    f2_mean_hz?: number;
  };
}

export const assessmentApi = {
  async getNextPatientId(): Promise<string> {
    const res = await apiClient.get<{ next_patient_id: string }>('/api/v1/patients/next-id');
    return res.data.next_patient_id;
  },

  async listAssessments(params?: {
    status?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<AssessmentListResponse> {
    const res = await apiClient.get<AssessmentListResponse>('/api/v1/assessments', {
      params: {
        status: params?.status,
        search: params?.search,
        page: params?.page || 1,
        page_size: params?.pageSize || 10,
      },
    });
    return res.data;
  },

  async getAssessment(id: string): Promise<AssessmentDetailResponse> {
    const res = await apiClient.get<AssessmentDetailResponse>(`/api/v1/assessments/${id}`);
    return res.data;
  },

  async createAssessment(payload: AssessmentCreatePayload): Promise<AssessmentDetailResponse> {
    const res = await apiClient.post<AssessmentDetailResponse>('/api/v1/assessments', payload);
    return res.data;
  },

  async uploadRecordings(assessmentId: string, files: File[]): Promise<RecordingResponse[]> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    const res = await apiClient.post<RecordingResponse[]>(
      `/api/v1/assessments/${assessmentId}/recordings`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return res.data;
  },

  async processAssessment(assessmentId: string): Promise<{ message: string; data: any }> {
    const res = await apiClient.post<{ message: string; data: any }>(
      `/api/v1/assessments/${assessmentId}/process`
    );
    return res.data;
  },

  async getResults(assessmentId: string): Promise<AssessmentResultsResponse> {
    const res = await apiClient.get<AssessmentResultsResponse>(
      `/api/v1/assessments/${assessmentId}/results`
    );
    return res.data;
  },

  async getAudioAnalysis(assessmentId: string, recordingId: string): Promise<AudioAnalysisResponse> {
    const res = await apiClient.get<AudioAnalysisResponse>(
      `/api/v1/assessments/${assessmentId}/recordings/${recordingId}/audio-analysis`
    );
    return res.data;
  },

  getAudioStreamUrl(assessmentId: string, recordingId: string): string {
    return `${API_BASE_URL}/api/v1/assessments/${assessmentId}/recordings/${recordingId}/audio`;
  },

  getExportCsvUrl(assessmentId: string): string {
    return `${API_BASE_URL}/api/v1/assessments/${assessmentId}/export`;
  },

  async deleteAssessment(assessmentId: string): Promise<void> {
    await apiClient.delete(`/api/v1/assessments/${assessmentId}`);
  },
};
