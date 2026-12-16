import { useState, useEffect, useCallback, useRef } from 'react';
import { deviceApi, type DeviceStatusResponse, type DeviceRecordingItem } from '../services/deviceApi';

interface UseDeviceTelemetryReturn {
  status: DeviceStatusResponse | null;
  recordings: DeviceRecordingItem[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const useDeviceTelemetry = (pollingIntervalMs: number = 4000): UseDeviceTelemetryReturn => {
  const [status, setStatus] = useState<DeviceStatusResponse | null>(null);
  const [recordings, setRecordings] = useState<DeviceRecordingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef<boolean>(true);

  const fetchTelemetry = useCallback(async (isManual: boolean = false) => {
    if (isManual) {
      setRefreshing(true);
    }
    try {
      const [statusRes, recordingsRes] = await Promise.all([
        deviceApi.getStatus().catch((err) => ({
          connected: false,
          recording: false,
          total_bytes: 0,
          used_bytes: 0,
          free_bytes: 0,
          file_count: 0,
          max_record_seconds: 30,
          sample_rate: 16000,
          uptime_ms: 0,
          wifi_clients: 0,
          error: err?.message || 'Device unreachable',
        })),
        deviceApi.listRecordings().catch(() => []),
      ]);

      if (isMountedRef.current) {
        setStatus(statusRes);
        setRecordings(recordingsRes);
        setError(null);
      }
    } catch (err: any) {
      if (isMountedRef.current) {
        setError(err?.message || 'Error fetching hardware telemetry');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchTelemetry(false);

    const interval = setInterval(() => {
      // Pause polling if user is in another tab or minimized
      if (!document.hidden) {
        fetchTelemetry(false);
      }
    }, pollingIntervalMs);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchTelemetry(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMountedRef.current = false;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchTelemetry, pollingIntervalMs]);

  return {
    status,
    recordings,
    loading,
    refreshing,
    error,
    refresh: () => fetchTelemetry(true),
  };
};
