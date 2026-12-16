import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, MoreVertical, Check, AlertTriangle, XCircle, Trash2, RefreshCw, Info } from 'lucide-react';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';
import { processAudioFile } from '../../hooks/useAudioMetadata';

interface AudioRecordingItemProps {
  recording: AudioRecording;
  isPlaying: boolean;
  onPlay: (id: string) => void;
  onPause: () => void;
  onRemove: (id: string) => void;
  onReplace: (id: string, newRecording: AudioRecording) => void;
}

export const AudioRecordingItem: React.FC<AudioRecordingItemProps> = ({
  recording,
  isPlaying,
  onPlay,
  onPause,
  onRemove,
  onReplace,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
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

  // Format duration into mm:ss.s (e.g., 00:12.4)
  const formatDuration = (dur: number | null): string => {
    if (dur === null || isNaN(dur)) return '--:--.-';
    const mins = Math.floor(dur / 60);
    const secs = (dur % 60).toFixed(1);
    const paddedMins = mins.toString().padStart(2, '0');
    const paddedSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
    return `${paddedMins}:${paddedSecs}`;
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

  // 32-bar waveform rendering
  const peaks = recording.peaks || [
    0.2, 0.35, 0.5, 0.7, 0.9, 0.75, 0.55, 0.4, 0.6, 0.85, 0.65, 0.45, 0.3, 0.25, 0.45, 0.7,
    0.85, 0.75, 0.5, 0.35, 0.55, 0.75, 0.6, 0.4, 0.3, 0.2, 0.15, 0.3, 0.45, 0.3, 0.2, 0.1
  ];

  return (
    <>
      <div className={`audio-recording-item ${isPlaying ? 'is-playing' : ''}`}>
        {/* Play / Pause circular button */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className="audio-play-button"
          aria-label={isPlaying ? `Pause ${recording.fileName}` : `Play ${recording.fileName}`}
        >
          {isPlaying ? (
            <Pause size={14} className="fill-current text-[#5545E8]" />
          ) : (
            <Play size={14} className="fill-current text-[#5545E8] translate-x-0.5" />
          )}
        </button>

        {/* Mini Waveform Display */}
        <div className="audio-waveform-container" aria-hidden="true">
          <svg className="audio-waveform-svg" viewBox="0 0 96 24" preserveAspectRatio="none">
            {peaks.map((p, idx) => {
              const barHeight = Math.max(3, p * 20);
              const y = (24 - barHeight) / 2;
              const x = idx * 3;
              return (
                <rect
                  key={idx}
                  x={x}
                  y={y}
                  width={2}
                  height={barHeight}
                  rx={1}
                  fill="#77ADD4"
                  className={isPlaying ? 'waveform-bar-playing' : ''}
                />
              );
            })}
          </svg>
        </div>

        {/* File name */}
        <div className="audio-file-info" title={recording.fileName}>
          <span className="audio-file-name">{recording.fileName}</span>
        </div>

        {/* Duration */}
        <div className="audio-file-duration">
          {formatDuration(recording.duration)}
        </div>

        {/* Validation Badge */}
        <div className="audio-status-badge-container">
          {recording.status === 'valid' && (
            <span className="audio-badge badge-valid">
              <Check size={12} strokeWidth={2.5} className="mr-1" />
              Valid
            </span>
          )}
          {recording.status === 'warning' && (
            <span className="audio-badge badge-warning" title={recording.errorMessage}>
              <AlertTriangle size={12} strokeWidth={2} className="mr-1" />
              Warning
            </span>
          )}
          {recording.status === 'invalid' && (
            <span className="audio-badge badge-invalid" title={recording.errorMessage}>
              <XCircle size={12} strokeWidth={2} className="mr-1" />
              Invalid
            </span>
          )}
          {recording.status === 'validating' && (
            <span className="audio-badge badge-validating">
              <RefreshCw size={11} className="animate-spin mr-1" />
              Checking
            </span>
          )}
        </div>

        {/* More Actions Menu */}
        <div className="audio-menu-wrapper" ref={menuRef}>
          <button
            type="button"
            className="audio-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={`Options for ${recording.fileName}`}
            aria-expanded={menuOpen}
          >
            <MoreVertical size={16} strokeWidth={2} />
          </button>

          {menuOpen && (
            <div className="audio-actions-popover" role="menu">
              <button
                type="button"
                className="popover-item"
                onClick={handleReplaceClick}
                role="menuitem"
              >
                <RefreshCw size={13} className="text-slate-500" />
                <span>Replace file</span>
              </button>
              <button
                type="button"
                className="popover-item"
                onClick={() => {
                  setMenuOpen(false);
                  setShowDetailsModal(true);
                }}
                role="menuitem"
              >
                <Info size={13} className="text-slate-500" />
                <span>File details</span>
              </button>
              <div className="popover-divider" />
              <button
                type="button"
                className="popover-item item-danger"
                onClick={() => {
                  setMenuOpen(false);
                  onRemove(recording.id);
                }}
                role="menuitem"
              >
                <Trash2 size={13} className="text-rose-600" />
                <span>Remove recording</span>
              </button>
            </div>
          )}

          <input
            type="file"
            ref={replaceInputRef}
            accept=".wav,.mp3,.m4a,.flac,audio/wav,audio/mpeg,audio/mp4,audio/flac"
            style={{ display: 'none' }}
            onChange={handleFileReplaced}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* File Details Modal / Drawer */}
      {showDetailsModal && (
        <div className="modal-backdrop" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Audio File Details</h3>
            <div className="modal-details-grid">
              <div className="detail-row">
                <span className="detail-label">File Name:</span>
                <span className="detail-value">{recording.fileName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Size:</span>
                <span className="detail-value">{(recording.fileSize / 1024).toFixed(1)} KB</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">MIME Type:</span>
                <span className="detail-value">{recording.mimeType || 'audio/wav'}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Duration:</span>
                <span className="detail-value">{formatDuration(recording.duration)}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Status:</span>
                <span className="detail-value capitalize">{recording.status}</span>
              </div>
              {recording.errorMessage && (
                <div className="detail-row">
                  <span className="detail-label text-rose-600">Error:</span>
                  <span className="detail-value text-rose-600">{recording.errorMessage}</span>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="secondary-button"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AudioRecordingItem;
