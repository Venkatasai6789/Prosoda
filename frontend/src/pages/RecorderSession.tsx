import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useDeviceTelemetry } from '../hooks/useDeviceTelemetry';
import RecorderMetricsStrip from '../components/recorder/RecorderMetricsStrip';
import FlowForgeStorageBar from '../components/recorder/FlowForgeStorageBar';
import RecordingConsoleDeck from '../components/recorder/RecordingConsoleDeck';
import DeviceRecordingsVault from '../components/recorder/DeviceRecordingsVault';
import '../styles/recorder.css';

export const RecorderSession: React.FC = () => {
  const navigate = useNavigate();
  const { status, recordings, refresh } = useDeviceTelemetry(4000);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  return (
    <main className="recorder-studio-page">
      {/* Top Breadcrumb Navigation */}
      <div className="workspace-top-bar">
        <button
          type="button"
          onClick={() => navigate('/assessments')}
          className="back-nav-btn"
          aria-label="Back to Assessments Archive"
        >
          <ArrowLeft size={13} strokeWidth={2} />
          <span>Assessments Archive</span>
        </button>
      </div>

      {/* Page Heading Row */}
      <div className="recorder-heading-row">
        <div className="heading-title-group">
          <h1>Hardware Voice Acquisition Studio</h1>
          <p className="heading-description">
            High-fidelity acoustic intake via INMP441 I2S MEMS microphone & ESP32 LittleFS flash.
          </p>
        </div>
      </div>

      {/* Notification Toast */}
      {toastMessage && (
        <div className="recorder-toast-banner" role="status" aria-live="polite">
          <CheckCircle2 size={15} className="text-emerald-600 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Section 1: Telemetry KPI Cards (4-Column Grid) */}
      <section className="recorder-section" aria-label="Hardware Telemetry Metrics">
        <RecorderMetricsStrip status={status} recordingCount={recordings.length} />
      </section>

      {/* Section 2: FlowForge-Style LittleFS Storage Allocation Bar */}
      <section className="recorder-section" aria-label="LittleFS Memory Allocation">
        <FlowForgeStorageBar status={status} />
      </section>

      {/* Section 3: Live Clinical Recording Controller Deck */}
      <section className="recorder-section" aria-label="Live Recording Console">
        <RecordingConsoleDeck status={status} onRefreshNeeded={refresh} />
      </section>

      {/* Section 4: Acoustic Asset Vault Table */}
      <section className="recorder-section" aria-label="Saved Recordings Vault">
        <DeviceRecordingsVault
          recordings={recordings}
          onRefresh={refresh}
          onToast={showToast}
        />
      </section>
    </main>
  );
};

export default RecorderSession;
