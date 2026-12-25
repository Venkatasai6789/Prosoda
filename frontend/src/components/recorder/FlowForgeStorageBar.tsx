import React from 'react';
import { AlertCircle, CheckCircle2, HardDrive, WifiOff } from 'lucide-react';
import type { DeviceStatusResponse } from '../../services/deviceApi';

interface FlowForgeStorageBarProps {
  status: DeviceStatusResponse | null;
}

export const FlowForgeStorageBar: React.FC<FlowForgeStorageBarProps> = ({ status }) => {
  const isConnected = status?.connected ?? false;

  const totalBytes = status?.total_bytes || 1440000;
  const usedBytes = status?.used_bytes || 0;
  const freeBytes = status?.free_bytes || totalBytes - usedBytes;

  const systemIndexBytes = isConnected && usedBytes > 8192 ? 12288 : 4096;
  const audioFilesBytes = usedBytes > systemIndexBytes ? usedBytes - systemIndexBytes : usedBytes;

  const audioPct = totalBytes > 0 ? (audioFilesBytes / totalBytes) * 100 : 0;
  const systemPct = totalBytes > 0 ? (systemIndexBytes / totalBytes) * 100 : 0;
  const usedPct = totalBytes > 0 ? (usedBytes / totalBytes) * 100 : 0;

  const formatKB = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;
  const isLowStorage = isConnected && freeBytes < 120000;

  return (
    <div className="ingot-card p-5 space-y-3.5" aria-label="LittleFS Flash Storage Distribution">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-[8px] bg-[#EBF5FE] text-[#2E96E8] flex items-center justify-center">
            <HardDrive size={14} />
          </span>
          <h3 className="font-display text-[14.5px] font-bold text-[#1E293B]">
            LittleFS Memory Distribution
          </h3>
        </div>
        <span className="text-[12px] text-[#5C6F91] tabular-nums">
          Using <strong className="text-[#1E293B]">{isConnected ? formatKB(usedBytes) : '—'}</strong> of{' '}
          {formatKB(totalBytes)} ({usedPct.toFixed(1)}%)
        </span>
      </div>

      {/* Ingot Hatched Multi-Segment Allocation Track (Navy + Cerulean + Hatched Free) */}
      <div
        className="w-full h-[22px] rounded-[8px] ingot-hatched-track flex overflow-hidden p-0"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(usedPct)}
      >
        {audioPct > 0 && (
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${audioPct}%`,
              background: 'linear-gradient(90deg, #1E7AD8 0%, #4DB3FA 100%)',
            }}
            title={`Audio Files: ${formatKB(audioFilesBytes)}`}
          />
        )}
        {systemPct > 0 && isConnected && (
          <div
            className="h-full transition-all duration-500"
            style={{
              width: `${systemPct}%`,
              background: 'linear-gradient(90deg, #69C2FD 0%, #A9DCFF 100%)',
            }}
            title={`System Overhead: ${formatKB(systemIndexBytes)}`}
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-5 text-[11.5px] text-[#5C6F91] font-medium">
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2 rounded-[2px] bg-[#1E7AD8]" />
          Saved WAV Audio ({isConnected ? formatKB(audioFilesBytes) : '0 KB'})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2 rounded-[2px] bg-[#69C2FD]" />
          Partition Tables ({isConnected ? formatKB(systemIndexBytes) : '0 KB'})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="w-2.5 h-2 rounded-[2px] ingot-hatched-track border border-[#CDD9E8]" />
          Available Buffer ({isConnected ? formatKB(freeBytes) : formatKB(totalBytes)})
        </span>
      </div>

      {!isConnected ? (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-[9px] bg-[#F4F9FE] border border-[#DCEBF9] text-[11.5px] text-[#5C6F91]"
          role="status"
        >
          <WifiOff size={14} className="text-[#1E7AD8] shrink-0" />
          <span>
            <strong className="text-[#1E293B]">Device Offline:</strong> Connect to{' '}
            <code className="font-mono text-[11px] text-[#1665BA]">ESP32_Voice_Recorder</code> to inspect live LittleFS flash storage.
          </span>
        </div>
      ) : isLowStorage ? (
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-[9px] bg-[#FBF1F3] border border-[#EAC9CF] text-[11.5px] text-[#9E3342]"
          role="alert"
        >
          <AlertCircle size={14} className="shrink-0" />
          <span>
            <strong>Storage Headroom Warning:</strong> Less than {formatKB(freeBytes)} remaining. Archive older recordings to avoid truncated 30s speech takes.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-2 px-3 py-2 rounded-[9px] bg-[#ECF5E4] border border-[#C9E4C5] text-[11.5px] text-[#167A5F]">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>
            <strong>Partition Healthy:</strong> Sufficient flash buffer available for consecutive 16 kHz uncompressed speech screening tasks.
          </span>
        </div>
      )}
    </div>
  );
};

export default FlowForgeStorageBar;
