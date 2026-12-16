import React, { useState, useEffect } from 'react';
import { Radio, X, Check, Loader2, FileAudio, AlertCircle } from 'lucide-react';
import { deviceApi, type DeviceRecordingItem } from '../../services/deviceApi';
import { processAudioFile } from '../../hooks/useAudioMetadata';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';

interface RecorderAttachModalProps {
  onClose: () => void;
  onAddRecordings: (newRecordings: AudioRecording[]) => void;
  existingRecordings?: AudioRecording[];
}

export const RecorderAttachModal: React.FC<RecorderAttachModalProps> = ({
  onClose,
  onAddRecordings,
  existingRecordings = [],
}) => {
  const [recordings, setRecordings] = useState<DeviceRecordingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedNames, setSelectedNames] = useState<string[]>([]);
  const [importing, setImporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    deviceApi
      .listRecordings()
      .then((data) => {
        if (isMounted) {
          setRecordings(data);
          // Pre-select first recording if available
          if (data.length > 0) {
            setSelectedNames([data[0].name]);
          }
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to fetch recordings from ESP32');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const toggleSelect = (name: string) => {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const handleAttachSelected = async () => {
    if (selectedNames.length === 0 || importing) return;
    setImporting(true);
    setError(null);

    const newlyProcessed: AudioRecording[] = [];

    try {
      for (const name of selectedNames) {
        // Prevent duplicate intake
        const isDuplicate = existingRecordings.some((r) => r.fileName === name);
        if (isDuplicate) continue;

        const downloadUrl = deviceApi.getDownloadUrl(name);
        const resp = await fetch(downloadUrl);
        if (!resp.ok) {
          throw new Error(`Failed to download ${name} from ESP32`);
        }
        const blob = await resp.blob();
        const file = new File([blob], name, { type: 'audio/wav' });
        const processed = await processAudioFile(file);
        newlyProcessed.push(processed);
      }

      if (newlyProcessed.length > 0) {
        onAddRecordings(newlyProcessed);
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error attaching audio from hardware');
    } finally {
      setImporting(false);
    }
  };

  const formatKB = (bytes: number) => {
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card recorder-source-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recorder-source-title"
      >
        <div className="modal-header-row">
          <div className="flex items-center gap-2">
            <span className="modal-icon-badge">
              <Radio size={15} className="text-indigo-600" />
            </span>
            <h3 id="recorder-source-title" className="modal-title">
              Attach from ESP32 Voice Recorder
            </h3>
          </div>
          <button type="button" onClick={onClose} className="modal-close-btn" aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <p className="modal-body-text">
          Select linear 16kHz PCM recordings stored on the ESP32 hardware to import directly into this assessment session.
        </p>

        {error && (
          <div className="modal-alert-box error mb-3" role="alert">
            <AlertCircle size={14} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
            <Loader2 size={16} className="animate-spin text-indigo-600" />
            <span>Connecting to board and listing files...</span>
          </div>
        ) : recordings.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded border border-dashed border-slate-200">
            No recordings found on ESP32 LittleFS flash. Record takes in the Recorder Studio first.
          </div>
        ) : (
          <div className="device-files-selection-list">
            {recordings.map((rec) => {
              const isSelected = selectedNames.includes(rec.name);
              const isDuplicate = existingRecordings.some((r) => r.fileName === rec.name);

              return (
                <div
                  key={rec.name}
                  onClick={() => !isDuplicate && toggleSelect(rec.name)}
                  className={`device-file-item ${isSelected ? 'selected' : ''} ${isDuplicate ? 'disabled' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={isDuplicate}
                    onChange={() => toggleSelect(rec.name)}
                    className="device-checkbox"
                  />
                  <div className="device-file-info">
                    <span className="device-file-name">
                      <FileAudio size={13} className="text-slate-500 inline mr-1.5" />
                      {rec.name}
                    </span>
                    <span className="device-file-meta">
                      {formatKB(rec.size)} · ~{rec.duration_sec.toFixed(1)}s (16kHz Mono)
                    </span>
                  </div>
                  {isDuplicate && <span className="already-added-tag">Already added</span>}
                </div>
              );
            })}
          </div>
        )}

        <div className="modal-footer-btns mt-4">
          <button
            type="button"
            className="btn-modal-secondary"
            onClick={onClose}
            disabled={importing}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-review-primary"
            onClick={handleAttachSelected}
            disabled={importing || selectedNames.length === 0}
          >
            {importing ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Importing Takes...</span>
              </>
            ) : (
              <>
                <Check size={14} strokeWidth={2.4} />
                <span>Attach Selected ({selectedNames.length})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecorderAttachModal;
