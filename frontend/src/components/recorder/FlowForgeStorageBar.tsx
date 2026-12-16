import React from 'react';
import { AlertCircle, CheckCircle2, HardDrive } from 'lucide-react';
import type { DeviceStatusResponse } from '../../services/deviceApi';

interface FlowForgeStorageBarProps {
  status: DeviceStatusResponse | null;
}

export const FlowForgeStorageBar: React.FC<FlowForgeStorageBarProps> = ({ status }) => {
  const isConnected = status?.connected ?? false;

  const totalBytes = status?.total_bytes || 1440000;
  const usedBytes = status?.used_bytes || 0;
  const freeBytes = status?.free_bytes || (totalBytes - usedBytes);

  // Approximate LittleFS index overhead (fixed blocks)
  const systemIndexBytes = isConnected && usedBytes > 8192 ? 12288 : 4096;
  const audioFilesBytes = usedBytes > systemIndexBytes ? usedBytes - systemIndexBytes : usedBytes;

  const audioPct = totalBytes > 0 ? (audioFilesBytes / totalBytes) * 100 : 0;
  const systemPct = totalBytes > 0 ? (systemIndexBytes / totalBytes) * 100 : 0;
  const freePct = totalBytes > 0 ? (freeBytes / totalBytes) * 100 : 100;

  const formatKB = (bytes: number) => {
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  const isLowStorage = isConnected && freeBytes < 120000; // Less than ~3-4 full takes

  return (
    <div className="flowforge-card" aria-label="LittleFS Flash Storage Distribution">
      <div className="flowforge-header">
        <div className="flowforge-title-group">
          <HardDrive size={15} className="text-slate-600" />
          <h3 className="flowforge-title">LittleFS Memory Distribution</h3>
        </div>
        <span className="flowforge-capacity-label">
          Using <strong>{isConnected ? formatKB(usedBytes) : '—'}</strong> of {formatKB(totalBytes)} ({totalBytes > 0 ? ((usedBytes / totalBytes) * 100).toFixed(1) : 0}%)
        </span>
      </div>

      {/* Segmented FlowForge Progress Bar */}
      <div className="flowforge-bar-container" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((usedBytes / totalBytes) * 100)}>
        <div
          className="flowforge-segment audio"
          style={{ width: `${audioPct}%` }}
          title={`Audio Files: ${formatKB(audioFilesBytes)}`}
        />
        <div
          className="flowforge-segment system"
          style={{ width: `${systemPct}%` }}
          title={`System Overhead: ${formatKB(systemIndexBytes)}`}
        />
        <div
          className="flowforge-segment free"
          style={{ width: `${freePct}%` }}
          title={`Available: ${formatKB(freeBytes)}`}
        />
      </div>

      {/* Legend Row */}
      <div className="flowforge-legend-row">
        <div className="legend-item">
          <span className="legend-dot audio-dot" />
          <span className="legend-text">Saved WAV Audio ({isConnected ? formatKB(audioFilesBytes) : '0 KB'})</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot system-dot" />
          <span className="legend-text">Partition Tables ({isConnected ? formatKB(systemIndexBytes) : '0 KB'})</span>
        </div>
        <div className="legend-item">
          <span className="legend-dot free-dot" />
          <span className="legend-text">Available Buffer ({isConnected ? formatKB(freeBytes) : formatKB(totalBytes)})</span>
        </div>
      </div>

      {/* Advisory Notice */}
      {isLowStorage ? (
        <div className="flowforge-alert warning" role="alert">
          <AlertCircle size={14} className="shrink-0 text-amber-600" />
          <span>
            <strong>Storage Headroom Warning:</strong> Less than {formatKB(freeBytes)} remaining. Delete or archive older recordings to prevent truncated takes during 30s child speech assessments.
          </span>
        </div>
      ) : (
        <div className="flowforge-alert info">
          <CheckCircle2 size={14} className="shrink-0 text-emerald-600" />
          <span>
            <strong>Partition Healthy:</strong> Sufficient flash buffer available for consecutive 16kHz uncompressed speech screening tasks.
          </span>
        </div>
      )}
    </div>
  );
};

export default FlowForgeStorageBar;
