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
    <div className="bg-white rounded-xl border border-[#E3E9F1] p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Speech Recording:
        </span>
        <div className="relative inline-block">
          <select
            value={selectedRecordingId}
            onChange={(e) => onSelectRecording(e.target.value)}
            className="appearance-none bg-[#F7F9FC] border border-[#D5DDE8] text-[#172235] font-semibold text-xs rounded-lg py-1.5 pl-3 pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#5145E8]/20 focus:border-[#5145E8]"
          >
            {recordings.map((rec) => {
              const scoreText =
                rec.prediction_score !== undefined && rec.prediction_score !== null
                  ? ` · Score: ${rec.prediction_score.toFixed(1)}%`
                  : '';
              return (
                <option key={rec.recording_id} value={rec.recording_id}>
                  {rec.original_filename} ({rec.duration.toFixed(2)}s){scoreText}
                </option>
              );
            })}
          </select>
          <ChevronDown
            size={14}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
        </div>
      </div>

      {/* Recording Status Metadata Pill */}
      {current && (
        <div className="flex items-center gap-3 text-xs">
          <span className="font-mono text-slate-500">
            Duration: <strong className="text-slate-800">{current.duration.toFixed(2)}s</strong>
          </span>

          {current.prediction_score !== undefined && current.prediction_score !== null && (
            <span className="font-mono">
              Score:{' '}
              <strong className="text-[#172235]">
                {current.prediction_score.toFixed(1)}%
              </strong>
            </span>
          )}

          {current.classification && (
            <span
              className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                current.classification.includes('Elevated')
                  ? 'bg-[#FEF2F2] text-[#C94E57] border border-[#FCA5A5]'
                  : current.classification.includes('Borderline')
                  ? 'bg-[#FFFBEB] text-[#C58A36] border border-[#FCD34D]'
                  : 'bg-[#ECFDF5] text-[#25856C] border border-[#A7F3D0]'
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
