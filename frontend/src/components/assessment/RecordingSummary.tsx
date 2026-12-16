import React from 'react';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';

interface RecordingSummaryProps {
  recordings: AudioRecording[];
}

export const RecordingSummary: React.FC<RecordingSummaryProps> = ({ recordings }) => {
  const totalCount = recordings.length;
  const readableCount = recordings.filter((r) => r.status === 'valid').length;
  const issueCount = recordings.filter((r) => r.status === 'invalid' || r.status === 'warning').length;

  const totalDurationSeconds = recordings.reduce((acc, curr) => {
    return acc + (curr.duration && !isNaN(curr.duration) ? curr.duration : 0);
  }, 0);

  const formatTotalDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    const paddedMins = mins.toString().padStart(2, '0');
    const paddedSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
    return `${paddedMins}:${paddedSecs}`;
  };

  if (totalCount === 0) {
    return (
      <div className="recording-summary-strip empty">
        <span className="summary-empty-note">
          No recordings uploaded yet. Speech audio is required for acoustic evaluation.
        </span>
      </div>
    );
  }

  return (
    <div className="recording-summary-strip" aria-label="Audio Readiness Summary">
      <div className="summary-col">
        <span className="summary-label">Files Selected</span>
        <strong className="summary-value">{totalCount.toString().padStart(2, '0')}</strong>
      </div>

      <div className="summary-divider" aria-hidden="true" />

      <div className="summary-col">
        <span className="summary-label">Readable Recordings</span>
        <strong className="summary-value text-emerald-700">
          {readableCount.toString().padStart(2, '0')}
        </strong>
      </div>

      <div className="summary-divider" aria-hidden="true" />

      <div className="summary-col">
        <span className="summary-label">Validation Warnings</span>
        <strong className={`summary-value ${issueCount > 0 ? 'text-amber-600' : 'text-slate-600'}`}>
          {issueCount.toString().padStart(2, '0')}
        </strong>
      </div>

      <div className="summary-divider" aria-hidden="true" />

      <div className="summary-col">
        <span className="summary-label">Total Duration</span>
        <strong className="summary-value font-mono">
          {formatTotalDuration(totalDurationSeconds)}
        </strong>
      </div>
    </div>
  );
};

export default RecordingSummary;
