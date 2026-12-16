import React from 'react';
import { FileAudio, HardDrive, Clock, Cpu } from 'lucide-react';
import type { DeviceStatusResponse } from '../../services/deviceApi';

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

  const formatKB = (bytes: number) => {
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  const usedPercentage = totalBytes > 0 ? ((usedBytes / totalBytes) * 100).toFixed(1) : '0';

  // Approx. seconds remaining (16000 Hz * 2 bytes/sample = 32000 B/s)
  const remainingSeconds = freeBytes > 0 ? (freeBytes / 32000).toFixed(1) : '0.0';

  return (
    <div className="recorder-metrics-grid" aria-label="Hardware telemetry summary">
      {/* 1. Total Recordings */}
      <div className="kpi-card">
        <div className="kpi-header">
          <div className="kpi-title-row">
            <span className="kpi-icon-container blue">
              <FileAudio size={16} strokeWidth={2} />
            </span>
            <span className="kpi-label">Total Recordings</span>
          </div>
          <span className="kpi-badge success">16 kHz PCM</span>
        </div>
        <div className="kpi-body">
          <div className="kpi-value-row">
            <span className="kpi-value">{recordingCount.toString().padStart(2, '0')}</span>
            <span className="kpi-unit">files</span>
          </div>
          <p className="kpi-subtext">Stored in /recordings partition</p>
        </div>
      </div>

      {/* 2. Storage Used */}
      <div className="kpi-card">
        <div className="kpi-header">
          <div className="kpi-title-row">
            <span className="kpi-icon-container purple">
              <HardDrive size={16} strokeWidth={2} />
            </span>
            <span className="kpi-label">Storage Used</span>
          </div>
          <span className="kpi-badge warning">{usedPercentage}% used</span>
        </div>
        <div className="kpi-body">
          <div className="kpi-value-row">
            <span className="kpi-value">{isConnected ? formatKB(usedBytes) : '—'}</span>
          </div>
          <p className="kpi-subtext">Partition capacity: {formatKB(totalBytes)}</p>
        </div>
      </div>

      {/* 3. Free Capacity */}
      <div className="kpi-card">
        <div className="kpi-header">
          <div className="kpi-title-row">
            <span className="kpi-icon-container indigo">
              <Clock size={16} strokeWidth={2} />
            </span>
            <span className="kpi-label">Free Headroom</span>
          </div>
          <span className="kpi-badge neutral">~{remainingSeconds}s audio</span>
        </div>
        <div className="kpi-body">
          <div className="kpi-value-row">
            <span className="kpi-value">{isConnected ? formatKB(freeBytes) : '—'}</span>
          </div>
          <p className="kpi-subtext">Max single take: 30 seconds</p>
        </div>
      </div>

      {/* 4. Hardware Node State */}
      <div className="kpi-card">
        <div className="kpi-header">
          <div className="kpi-title-row">
            <span className="kpi-icon-container slate">
              <Cpu size={16} strokeWidth={2} />
            </span>
            <span className="kpi-label">Acoustic Unit</span>
          </div>
          <span className="kpi-badge info">SoftAP</span>
        </div>
        <div className="kpi-body">
          <div className="kpi-value-row">
            <span className="kpi-value">{isConnected ? (status?.recording ? 'Recording' : 'Ready') : 'Offline'}</span>
          </div>
          <p className="kpi-subtext">INMP441 · SSD1306 (0x3C)</p>
        </div>
      </div>
    </div>
  );
};

export default RecorderMetricsStrip;
