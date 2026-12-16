import { apiClient, API_BASE_URL } from './apiClient';
import type { RecordingResponse } from './assessmentApi';

export interface DeviceStatusResponse {
  connected: boolean;
  recording: boolean;
  current_file?: string;
  total_bytes: number;
  used_bytes: number;
  free_bytes: number;
  file_count: number;
  max_record_seconds: number;
  sample_rate: number;
  uptime_ms: number;
  wifi_clients: number;
  error?: string;
}

export interface DeviceRecordingItem {
  name: string;
  size: number;
  duration_sec: number;
}

export interface DeviceActionResponse {
  ok: boolean;
  message?: string;
  file?: string;
  bytes?: number;
  new_name?: string;
  old_name?: string;
  error?: string;
}

export const deviceApi = {
  async getStatus(): Promise<DeviceStatusResponse> {
    const res = await apiClient.get<DeviceStatusResponse>('/api/v1/device/status');
    return res.data;
  },

  async listRecordings(): Promise<DeviceRecordingItem[]> {
    const res = await apiClient.get<DeviceRecordingItem[]>('/api/v1/device/recordings');
    return res.data;
  },

  getDownloadUrl(filename: string): string {
    return `${API_BASE_URL}/api/v1/device/recordings/${encodeURIComponent(filename)}/download`;
  },

  async deleteRecording(filename: string): Promise<DeviceActionResponse> {
    const res = await apiClient.delete<DeviceActionResponse>(
      `/api/v1/device/recordings/${encodeURIComponent(filename)}`
    );
    return res.data;
  },

  async renameRecording(filename: string, newName: string): Promise<DeviceActionResponse> {
    const res = await apiClient.post<DeviceActionResponse>(
      `/api/v1/device/recordings/${encodeURIComponent(filename)}/rename`,
      { new_name: newName }
    );
    return res.data;
  },

  async attachRecording(
    filename: string,
    assessmentId: string,
    customFilename?: string
  ): Promise<RecordingResponse> {
    const res = await apiClient.post<RecordingResponse>(
      `/api/v1/device/recordings/${encodeURIComponent(filename)}/attach`,
      {
        assessment_id: assessmentId,
        custom_filename: customFilename,
      }
    );
    return res.data;
  },

  async startRecording(): Promise<DeviceActionResponse> {
    const res = await apiClient.post<DeviceActionResponse>('/api/v1/device/record/start');
    return res.data;
  },

  async stopRecording(): Promise<DeviceActionResponse> {
    const res = await apiClient.post<DeviceActionResponse>('/api/v1/device/record/stop');
    return res.data;
  },
};
