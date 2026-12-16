import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Wifi, HardDrive, Mic, ChevronDown, Activity, ArrowRight, AlertCircle } from 'lucide-react';
import { useDeviceTelemetry } from '../../hooks/useDeviceTelemetry';

export const HardwareStatusCapsule: React.FC = () => {
  const navigate = useNavigate();
  const { status, loading } = useDeviceTelemetry(5000);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setPopoverOpen(false);
      }
    };
    if (popoverOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [popoverOpen]);

  const isConnected = status?.connected ?? false;
  const isRecording = status?.recording ?? false;

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 KB';
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  const freePct = status && status.total_bytes > 0
    ? Math.round((status.free_bytes / status.total_bytes) * 100)
    : 0;

  return (
    <div className="hardware-capsule-wrapper" ref={popoverRef}>
      {/* Telemetry Capsule Widget (No Green Bubbles) */}
      <button
        type="button"
        onClick={() => setPopoverOpen(!popoverOpen)}
        className={`hardware-capsule ${isRecording ? 'recording' : isConnected ? 'connected' : 'offline'}`}
        aria-label="Inspect ESP32 hardware status"
        aria-expanded={popoverOpen}
      >
        <div className="capsule-icon-box" aria-hidden="true">
          {isRecording ? (
            <Activity size={13} className="text-indigo-600 animate-pulse" />
          ) : isConnected ? (
            <Cpu size={13} className="text-slate-600" />
          ) : (
            <AlertCircle size={13} className="text-slate-400" />
          )}
        </div>

        <div className="capsule-text-group">
          <span className="capsule-label">ESP32 UNIT</span>
          <span className="capsule-value">
            {loading ? (
              'Detecting...'
            ) : isRecording ? (
              <span className="recording-text">Recording Take...</span>
            ) : isConnected ? (
              `Online · ${freePct}% Free`
            ) : (
              'Offline · Inspect'
            )}
          </span>
        </div>

        <ChevronDown size={12} className="capsule-chevron text-slate-400" />
      </button>

      {/* Floating Telemetry Popover Drawer */}
      {popoverOpen && (
        <div className="hardware-telemetry-popover" role="dialog" aria-label="Hardware Telemetry Details">
          <div className="popover-header">
            <div>
              <h4 className="popover-title">Acoustic Hardware Node</h4>
              <p className="popover-subtitle">ESP32-D0WD-V3 Acquisition Unit</p>
            </div>
            <span className={`telemetry-status-pill ${isConnected ? 'online' : 'offline'}`}>
              {isConnected ? (isRecording ? 'Recording' : 'Active') : 'Disconnected'}
            </span>
          </div>

          <div className="telemetry-specs-list">
            <div className="spec-row">
              <span className="spec-label">
                <Mic size={12} className="spec-icon" />
                Microphone
              </span>
              <span className="spec-value">INMP441 I2S (16kHz 16b)</span>
            </div>

            <div className="spec-row">
              <span className="spec-label">
                <HardDrive size={12} className="spec-icon" />
                LittleFS Storage
              </span>
              <span className="spec-value">
                {isConnected ? `${formatBytes(status?.free_bytes || 0)} Free / ${formatBytes(status?.total_bytes || 0)}` : 'Unavailable'}
              </span>
            </div>

            <div className="spec-row">
              <span className="spec-label">
                <Wifi size={12} className="spec-icon" />
                Network Mode
              </span>
              <span className="spec-value">
                {isConnected ? 'SoftAP (192.168.4.1)' : 'Not Connected'}
              </span>
            </div>
          </div>

          <div className="popover-footer">
            <button
              type="button"
              className="btn-open-recorder"
              onClick={() => {
                setPopoverOpen(false);
                navigate('/recorder');
              }}
            >
              <span>Open Recorder Studio</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default HardwareStatusCapsule;
