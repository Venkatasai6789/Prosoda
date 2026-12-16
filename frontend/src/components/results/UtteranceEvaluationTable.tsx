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
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-8 text-center text-xs text-slate-500">
        No recordings submitted for this assessment.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] shadow-xs overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-[#EDF0F4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#172235]">Utterance-Level Evaluation</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Individual recording predictions and access to detailed acoustic inspection.
          </p>
        </div>

        <Link
          to={`/assessments/${assessmentId}/laboratory`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5145E8] hover:text-[#4335CE] transition-colors"
        >
          <span>Open Full Laboratory</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E3E9F1] bg-[#F7F9FC] text-slate-500 font-bold uppercase tracking-wider text-[11px]">
              <th className="py-3 px-4">Recording</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4">Prediction</th>
              <th className="py-3 px-4">Classification</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF0F4]">
            {recordings.map((rec) => {
              const score = rec.prediction_score;
              const hasScore = score !== undefined && score !== null;

              let classBadge = (
                <span className="text-slate-400 text-xs italic">Pending</span>
              );

              if (rec.classification) {
                const isElevated = rec.classification.includes('Elevated');
                const isBorderline = rec.classification.includes('Borderline');
                classBadge = (
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                      isElevated
                        ? 'bg-[#FEF2F2] text-[#C94E57] border border-[#FCA5A5]'
                        : isBorderline
                        ? 'bg-[#FFFBEB] text-[#C58A36] border border-[#FCD34D]'
                        : 'bg-[#ECFDF5] text-[#25856C] border border-[#A7F3D0]'
                    }`}
                  >
                    {isElevated ? (
                      <AlertTriangle size={11} />
                    ) : (
                      <CheckCircle2 size={11} />
                    )}
                    <span>{rec.classification}</span>
                  </span>
                );
              }

              return (
                <tr key={rec.recording_id} className="hover:bg-[#F7F9FC]/70 transition-colors">
                  <td className="py-3.5 px-4 font-medium text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                        <FileAudio size={14} />
                      </div>
                      <div className="truncate max-w-xs">
                        <span className="font-semibold text-slate-800 block truncate">
                          {rec.original_filename}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-400">
                          {rec.sample_rate}Hz mono • {(rec.file_size / 1024).toFixed(1)} KB
                        </span>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-slate-600">
                    {rec.duration.toFixed(2)}s
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {hasScore ? `${score!.toFixed(1)}%` : '—'}
                  </td>

                  <td className="py-3.5 px-4">{classBadge}</td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 capitalize">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {rec.processing_status || 'Processed'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <Link
                      to={`/assessments/${assessmentId}/laboratory?recordingId=${rec.recording_id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF0FF] text-[#5145E8] hover:bg-[#E3E7FE] transition-colors shadow-2xs"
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

      {/* Mobile Card-Based View */}
      <div className="sm:hidden divide-y divide-[#EDF0F4]">
        {recordings.map((rec) => (
          <div key={rec.recording_id} className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileAudio size={16} className="text-[#5145E8] shrink-0" />
                <span className="font-semibold text-xs text-slate-900 truncate">
                  {rec.original_filename}
                </span>
              </div>
              <span className="font-mono text-xs text-slate-500 shrink-0">
                {rec.duration.toFixed(2)}s
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <div>
                <span className="text-[10.5px] uppercase font-bold text-slate-400 block">Score</span>
                <span className="font-mono font-bold text-sm text-slate-900">
                  {rec.prediction_score !== undefined && rec.prediction_score !== null
                    ? `${rec.prediction_score.toFixed(1)}%`
                    : '—'}
                </span>
              </div>

              <div>
                <span className="text-[10.5px] uppercase font-bold text-slate-400 block text-right">
                  Classification
                </span>
                <span className="text-xs font-semibold text-slate-700">
                  {rec.classification || 'Pending'}
                </span>
              </div>
            </div>

            <Link
              to={`/assessments/${assessmentId}/laboratory?recordingId=${rec.recording_id}`}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-[#EEF0FF] text-[#5145E8]"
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
