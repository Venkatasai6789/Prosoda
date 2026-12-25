import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileAudio,
  Activity,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import type { RecordingResponse } from '../../services/assessmentApi';
import IngotHatchedBar from '../ui/IngotHatchedBar';

interface UtteranceEvaluationTableProps {
  assessmentId: string;
  recordings: RecordingResponse[];
}

export const UtteranceEvaluationTable: React.FC<UtteranceEvaluationTableProps> = ({
  assessmentId,
  recordings,
}) => {
  if (recordings.length === 0) {
    return (
      <div className="ingot-card p-8 text-center text-[12.5px] text-[#5C6F91]">
        No recordings submitted for this assessment.
      </div>
    );
  }

  return (
    <div className="ingot-card overflow-hidden">
      <div className="px-5 py-4 border-b border-[#EBF0F7] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-[15.5px] font-bold text-[#1E293B]">
            Utterance-Level Evaluation
          </h3>
          <p className="text-[11.5px] text-[#5C6F91] mt-0.5">
            Individual recording predictions and direct launch into the synchronized acoustic laboratory.
          </p>
        </div>

        <Link
          to={`/assessments/${assessmentId}/laboratory`}
          className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1E6FB8] hover:text-[#1E293B] transition-colors no-underline"
        >
          <span>Open Full Laboratory</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr className="border-b border-[#E2EAF4] bg-[#F4F8FD] text-[#5C6F91] font-bold uppercase tracking-[0.04em] text-[10.5px]">
              <th className="py-3 px-5">Recording</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4 w-[180px]">Prediction Score</th>
              <th className="py-3 px-4">Classification</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBF0F7]">
            {recordings.map((rec) => {
              const score = rec.prediction_score;
              const hasScore = score !== undefined && score !== null;

              let classBadge = <span className="text-[#7F93B2] text-[11.5px] italic">Pending</span>;
              let barTone: 'mint' | 'cerulean' | 'rose' = 'cerulean';

              if (rec.classification) {
                const isElevated = rec.classification.includes('Elevated');
                const isBorderline = rec.classification.includes('Borderline');
                barTone = isElevated ? 'rose' : isBorderline ? 'cerulean' : 'mint';
                classBadge = (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                      isElevated
                        ? 'bg-[#FBF1F3] text-[#9E3342] border-[#EAC9CF]'
                        : isBorderline
                        ? 'bg-[#E7F3FD] text-[#1E4E8C] border-[#BFE0FA]'
                        : 'bg-[#ECF5E4] text-[#167A5F] border-[#C9E4C5]'
                    }`}
                  >
                    {isElevated ? <AlertTriangle size={11} /> : <CheckCircle2 size={11} />}
                    <span>{rec.classification}</span>
                  </span>
                );
              }

              return (
                <tr key={rec.recording_id} className="hover:bg-[#F7FAFE] transition-colors">
                  <td className="py-3.5 px-5 font-medium text-[#1E293B]">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-[9px] bg-[#EBF5FE] flex items-center justify-center text-[#2E96E8] shrink-0">
                        <FileAudio size={14} />
                      </div>
                      <div className="truncate max-w-xs">
                        <span className="font-semibold text-[#1E293B] block truncate">
                          {rec.original_filename}
                        </span>
                        <span className="font-mono text-[10.5px] text-[#7F93B2] tabular-nums">
                          {rec.sample_rate}Hz mono · {(rec.file_size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-[#5C6F91] tabular-nums">
                    {rec.duration.toFixed(2)}s
                  </td>

                  <td className="py-3.5 px-4">
                    {hasScore ? (
                      <div className="space-y-1">
                        <span className="font-mono font-bold text-[#1E293B] tabular-nums text-[12px]">
                          {score!.toFixed(1)}%
                        </span>
                        <IngotHatchedBar percentage={score!} tone={barTone} height={8} showThumb={false} />
                      </div>
                    ) : (
                      <span className="text-[#7F93B2]">—</span>
                    )}
                  </td>

                  <td className="py-3.5 px-4">{classBadge}</td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#5C6F91] capitalize">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#199473]" />
                      {rec.processing_status || 'Processed'}
                    </span>
                  </td>

                  <td className="py-3.5 px-5 text-right">
                    <Link
                      to={`/assessments/${assessmentId}/laboratory?recordingId=${rec.recording_id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[11.5px] font-semibold bg-[#EBF5FE] text-[#1E6FB8] border border-[#C6E2FA] hover:bg-[#DCEFFE] transition-colors no-underline"
                    >
                      <Activity size={12} />
                      <span>Inspect Recording</span>
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="sm:hidden divide-y divide-[#EBF0F7]">
        {recordings.map((rec) => (
          <div key={rec.recording_id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileAudio size={16} className="text-[#2E96E8] shrink-0" />
                <span className="font-semibold text-[12px] text-[#1E293B] truncate">
                  {rec.original_filename}
                </span>
              </div>
              <span className="font-mono text-[11.5px] text-[#5C6F91] shrink-0 tabular-nums">
                {rec.duration.toFixed(2)}s
              </span>
            </div>

            <div className="flex items-center justify-between text-[12px] pt-1">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#7F93B2] block">Score</span>
                <span className="font-mono font-bold text-[14px] text-[#1E293B] tabular-nums">
                  {rec.prediction_score !== undefined && rec.prediction_score !== null
                    ? `${rec.prediction_score.toFixed(1)}%`
                    : '—'}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-[#7F93B2] block text-right">
                  Classification
                </span>
                <span className="text-[12px] font-semibold text-[#3C4F73]">
                  {rec.classification || 'Pending'}
                </span>
              </div>
            </div>

            <Link
              to={`/assessments/${assessmentId}/laboratory?recordingId=${rec.recording_id}`}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-[9px] text-[12px] font-semibold bg-[#EBF5FE] text-[#1E6FB8] border border-[#C6E2FA] no-underline"
            >
              <Activity size={12} />
              <span>Inspect in Laboratory</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UtteranceEvaluationTable;
