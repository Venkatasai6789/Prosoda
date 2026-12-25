import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { RecordingResponse } from '../../services/assessmentApi';

interface RecordingSelectorProps {
  recordings: RecordingResponse[];
  selectedRecordingId: string;
  onSelectRecording: (recordingId: string) => void;
}

export const RecordingSelector: React.FC<RecordingSelectorProps> = ({
  recordings,
  selectedRecordingId,
  onSelectRecording,
}) => {
  if (recordings.length === 0) return null;

  const current = recordings.find((r) => r.recording_id === selectedRecordingId) || recordings[0];

  return (
    <div className="ingot-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-[0.05em]">
          Recording
        </span>
        <div className="relative inline-block">
          <select
            value={selectedRecordingId}
            onChange={(e) => onSelectRecording(e.target.value)}
            className="appearance-none bg-[#F4F9FE] border border-[#DCEBF9] text-[#1E293B] font-semibold text-[12px] rounded-[9px] py-1.5 pl-3 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#4DB3FA]/25 focus:border-[#1E7AD8]"
          >
            {recordings.map((rec) => (
              <option key={rec.recording_id} value={rec.recording_id}>
                {rec.original_filename} ({rec.duration.toFixed(2)}s)
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8B9BB2] pointer-events-none"
          />
        </div>
      </div>

      {current && (
        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          <span className="text-[#64748B] tabular-nums">
            <strong className="text-[#1E293B] font-mono">{current.duration.toFixed(2)}s</strong>
          </span>

          {typeof current.prediction_score === 'number' && (
            <span className="text-[#64748B] tabular-nums">
              Score <strong className="text-[#1E293B] font-mono">{current.prediction_score.toFixed(1)}%</strong>
            </span>
          )}

          {current.classification && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
                current.classification.includes('Elevated')
                  ? 'bg-[#FDF2F4] text-[#A63646] border-[#F0CDD3]'
                  : current.classification.includes('Borderline')
                  ? 'bg-[#EDF6FE] text-[#1665BA] border-[#C6E2FC]'
                  : 'bg-[#EBF7F2] text-[#127C5E] border-[#C4E7D9]'
              }`}
            >
              {current.classification}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default RecordingSelector;
