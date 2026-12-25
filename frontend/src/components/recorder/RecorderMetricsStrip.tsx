import React from 'react';
import { FileAudio, HardDrive, Clock, Cpu } from 'lucide-react';
import type { DeviceStatusResponse } from '../../services/deviceApi';
import IngotStatCard from '../ui/IngotStatCard';

interface RecorderMetricsStripProps {
  status: DeviceStatusResponse | null;
  recordingCount: number;
}

export const RecorderMetricsStrip: React.FC<RecorderMetricsStripProps> = ({
  status,
  recordingCount,
}) => {
  const isConnected = status?.connected ?? false;
  const totalBytes = status?.total_bytes || 1440000;
  const usedBytes = status?.used_bytes || 0;
  const freeBytes = status?.free_bytes || 0;

  const formatKB = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
  const usedRatio = totalBytes > 0 ? usedBytes / totalBytes : 0;
  const freeRatio = totalBytes > 0 ? freeBytes / totalBytes : 0;
  const remainingSeconds = freeBytes > 0 ? (freeBytes / 32000).toFixed(1) : '0.0';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" aria-label="Hardware telemetry summary">
      <IngotStatCard
        label="Total Recordings"
        value={recordingCount.toString().padStart(2, '0')}
        unit="files"
        icon={<FileAudio size={14} strokeWidth={1.9} />}
        ratio={recordingCount > 0 ? Math.min(1, recordingCount / 12) : 0}
        tone="navy"
        trendPrefix="16 kHz"
        trendPrefixClass="info"
        footerText="stored in /recordings"
      />
      <IngotStatCard
        label="Storage Used"
        value={isConnected ? formatKB(usedBytes) : '—'}
        icon={<HardDrive size={14} strokeWidth={1.9} />}
        ratio={isConnected ? usedRatio : 0}
        tone="cerulean"
        trendPrefix={isConnected ? `${(usedRatio * 100).toFixed(1)}%` : 'Offline'}
        trendPrefixClass={isConnected ? 'info' : 'muted'}
        footerText={`of ${formatKB(totalBytes)} partition`}
      />
      <IngotStatCard
        label="Free Headroom"
        value={isConnected ? formatKB(freeBytes) : '—'}
        icon={<Clock size={14} strokeWidth={1.9} />}
        ratio={isConnected ? freeRatio : 0}
        tone="mint"
        trendPrefix={isConnected ? `~${remainingSeconds}s` : '—'}
        trendPrefixClass={isConnected ? 'positive' : 'muted'}
        footerText="max take 30 seconds"
      />
      <IngotStatCard
        label="Acoustic Unit"
        value={isConnected ? (status?.recording ? 'Recording' : 'Ready') : 'Offline'}
        icon={<Cpu size={14} strokeWidth={1.9} />}
        ratio={isConnected ? 1 : 0.08}
        tone={isConnected ? (status?.recording ? 'cerulean' : 'sky') : 'slate'}
        trendPrefix="SoftAP"
        trendPrefixClass={isConnected ? 'positive' : 'muted'}
        footerText="INMP441 · SSD1306 (0x3C)"
      />
    </div>
  );
};

export default RecorderMetricsStrip;
