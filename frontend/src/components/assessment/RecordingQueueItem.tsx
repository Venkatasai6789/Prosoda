import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  MoreVertical,
  Trash2,
  RefreshCw,
  Info,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from 'lucide-react';
import type { AudioRecording, AudioValidationStatus } from '../../features/assessments/assessmentTypes';
import { processAudioFile } from '../../hooks/useAudioMetadata';

interface RecordingQueueItemProps {
  recording: AudioRecording;
  isPlaying: boolean;
  playbackProgress?: number; // 0 to 1
  onPlay: (id: string) => void;
  onPause: () => void;
  onRemove: (id: string) => void;
  onReplace: (id: string, newRecording: AudioRecording) => void;
}

export const RecordingQueueItem: React.FC<RecordingQueueItemProps> = ({
  recording,
  isPlaying,
  playbackProgress = 0,
  onPlay,
  onPause,
  onRemove,
  onReplace,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close more menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const formatDuration = (dur: number | null): string => {
    if (dur === null || isNaN(dur)) return '--:--.-';
    const mins = Math.floor(dur / 60);
    const secs = (dur % 60).toFixed(1);
    const paddedMins = mins.toString().padStart(2, '0');
    const paddedSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
    return `${paddedMins}:${paddedSecs}`;
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      onPause();
    } else {
      onPlay(recording.id);
    }
  };

  const handleReplaceClick = () => {
    setMenuOpen(false);
    replaceInputRef.current?.click();
  };

  const handleFileReplaced = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newRec = await processAudioFile(file);
      onReplace(recording.id, newRec);
    }
  };

  const getStatusBadge = (status: AudioValidationStatus) => {
    switch (status) {
      case 'valid':
        return (
          <span className="validation-badge valid" title="Technical format check passed">
            <CheckCircle2 size={11} strokeWidth={2.4} />
            <span>Valid</span>
          </span>
        );
      case 'warning':
        return (
          <span className="validation-badge warning" title="Technical warning detected">
            <AlertTriangle size={11} strokeWidth={2.4} />
            <span>Warning</span>
          </span>
        );
      case 'invalid':
        return (
          <span className="validation-badge invalid" title="Corrupt or unsupported audio">
            <XCircle size={11} strokeWidth={2.4} />
            <span>Invalid</span>
          </span>
        );
      case 'validating':
      default:
        return (
          <span className="validation-badge validating" title="Analyzing metadata">
            <span className="status-spinner" />
            <span>Checking</span>
          </span>
        );
    }
  };

  const peaks = recording.peaks || [
    0.2, 0.35, 0.5, 0.7, 0.9, 0.75, 0.55, 0.4, 0.6, 0.85, 0.65, 0.45, 0.3, 0.25, 0.45, 0.7,
    0.85, 0.75, 0.5, 0.35, 0.55, 0.75, 0.6, 0.4, 0.3, 0.2, 0.15, 0.3, 0.45, 0.3, 0.2, 0.1,
  ];

  return (
    <div className={`recording-queue-row-container ${isPlaying ? 'row-active' : ''}`}>
      <div className="recording-queue-row">
        {/* Playback Trigger Button */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`recording-play-btn ${isPlaying ? 'playing' : ''}`}
          aria-label={isPlaying ? `Pause ${recording.fileName}` : `Play ${recording.fileName}`}
        >
          {isPlaying ? (
            <Pause size={13} className="fill-current text-[#1E293B]" />
          ) : (
            <Play size={13} className="fill-current text-[#1E293B] translate-x-0.5" />
          )}
        </button>

        {/* Mini Waveform Display */}
        <div className="recording-waveform" aria-hidden="true">
          <svg className="waveform-svg" viewBox="0 0 96 22" preserveAspectRatio="none">
            {peaks.map((p, idx) => {
              const x = idx * 3;
              const barHeight = Math.max(3, p * 18);
              const y = (22 - barHeight) / 2;
              const barProgress = idx / peaks.length;
              const isPlayed = isPlaying && barProgress <= playbackProgress;

              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width="1.8"
                  height={barHeight}
                  rx="0.9"
                  fill={isPlayed ? '#1E7AD8' : '#76A8CE'}
                  className="transition-colors duration-100"
                />
              );
            })}
          </svg>
        </div>

        {/* Recording Identity & Metadata */}
        <div className="recording-info">
          <span className="recording-name" title={recording.fileName}>
            {recording.fileName}
          </span>
          <div className="recording-meta">
            <span className="font-mono">{formatDuration(recording.duration)}</span>
            <span className="meta-separator">·</span>
            <span>{formatFileSize(recording.fileSize)}</span>
          </div>
        </div>

        {/* Validation Badge */}
        <div className="recording-status">
          {getStatusBadge(recording.status)}
        </div>

        {/* Row Action Controls */}
        <div className="recording-actions">
          {/* Toggle details drawer */}
          <button
            type="button"
            onClick={() => setDetailsOpen(!detailsOpen)}
            className="row-action-icon-btn"
            title="Technical details"
            aria-label={`Toggle technical details for ${recording.fileName}`}
            aria-expanded={detailsOpen}
          >
            {detailsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {/* Context menu for remove/replace */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="row-action-icon-btn"
              title="More options"
              aria-label={`More options for ${recording.fileName}`}
            >
              <MoreVertical size={14} />
            </button>

            {menuOpen && (
              <div className="recording-dropdown-menu" role="menu">
                <button
                  type="button"
                  onClick={handleReplaceClick}
                  className="dropdown-menu-item"
                  role="menuitem"
                >
                  <RefreshCw size={13} />
                  <span>Replace Audio</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRemove(recording.id);
                  }}
                  className="dropdown-menu-item danger"
                  role="menuitem"
                >
                  <Trash2 size={13} />
                  <span>Remove Recording</span>
                </button>
              </div>
            )}

            <input
              ref={replaceInputRef}
              type="file"
              accept=".wav,.mp3,.m4a,.flac"
              style={{ display: 'none' }}
              onChange={handleFileReplaced}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* Expandable Technical Details Panel */}
      {detailsOpen && (
        <div className="recording-details-drawer">
          <div className="details-grid">
            <div className="detail-item">
              <span className="detail-label">File Type</span>
              <span className="detail-value">{recording.mimeType || 'audio/wav'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Exact Size</span>
              <span className="detail-value font-mono">{recording.fileSize.toLocaleString()} bytes</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Validated Duration</span>
              <span className="detail-value font-mono">
                {recording.duration ? `${recording.duration.toFixed(2)} seconds` : 'Pending decode'}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Technical Status</span>
              <span className="detail-value text-emerald-700">
                {recording.status === 'valid' ? 'Decoded & AudioBuffer validated' : recording.status}
              </span>
            </div>
          </div>
          <p className="details-clinical-note">
            <Info size={12} className="shrink-0 text-slate-400 mt-0.5" />
            <span>
              Technical validation confirms audio decodability and container integrity.
              Speech acoustic markers (eGeMAPS + HuBERT Layer 9) will be extracted upon final assessment submission.
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default RecordingQueueItem;
