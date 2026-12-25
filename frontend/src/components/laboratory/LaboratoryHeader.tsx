import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, HelpCircle, X, Sliders, User, Clock } from 'lucide-react';
import type { AssessmentDetailResponse } from '../../services/assessmentApi';

interface LaboratoryHeaderProps {
  assessment: AssessmentDetailResponse;
  selectedRecordingFilename?: string;
  downloadUrl?: string;
}

export const LaboratoryHeader: React.FC<LaboratoryHeaderProps> = ({
  assessment,
  selectedRecordingFilename,
  downloadUrl,
}) => {
  const [showHelp, setShowHelp] = useState(false);
  const formattedAge = `${assessment.age_years}y ${assessment.age_months}m`;

  return (
    <div className="space-y-3">
      {/* Compact Breadcrumb + Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2ECF6]">
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#64748B]">
          <Link
            to={`/assessments/${assessment.id}`}
            className="inline-flex items-center gap-1.5 font-semibold text-[#64748B] hover:text-[#1E7AD8] transition-colors no-underline"
          >
            <ArrowLeft size={13} strokeWidth={2.2} />
            <span>Assessment Report</span>
          </Link>
          <span className="text-[#CBDCEE]">/</span>
          <span className="font-mono text-[#64748B]">{assessment.assessment_reference}</span>
          <span className="text-[#CBDCEE]">/</span>
          <span className="text-[#1E293B] font-semibold">Audio Lab</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="btn-prosoda-secondary h-[36px] text-[12px]"
          >
            <HelpCircle size={13} className="text-[#1E7AD8]" />
            <span>Guide</span>
          </button>

          {downloadUrl && (
            <a
              href={downloadUrl}
              download={selectedRecordingFilename || 'recording.wav'}
              className="btn-prosoda-primary h-[36px] text-[12px] no-underline"
            >
              <Download size={13} strokeWidth={2.2} />
              <span>Download WAV</span>
            </a>
          )}
        </div>
      </div>

      {/* Concise Header Card */}
      <div className="ingot-card px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[22px] font-extrabold text-[#1E293B] tracking-[-0.025em]">
            Audio Analysis Laboratory
          </h1>
          {selectedRecordingFilename && (
            <p className="text-[11.5px] font-mono text-[#64748B] mt-0.5 truncate max-w-md">
              {selectedRecordingFilename}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
          <span className="font-mono font-bold text-[#1E7AD8] bg-[#EDF6FE] px-2.5 py-1 rounded-full border border-[#CBE4FC]">
            {assessment.patient_id}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4F9FE] border border-[#E2ECF6] text-[#334155] font-medium">
            <User size={12} className="text-[#4DB3FA]" />
            {assessment.child_name || 'Anonymous'}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4F9FE] border border-[#E2ECF6] text-[#334155] font-medium tabular-nums">
            <Clock size={12} className="text-[#4DB3FA]" />
            {formattedAge}
          </span>
        </div>
      </div>

      {/* Concise Collapsible Guide */}
      {showHelp && (
        <div className="ingot-card p-4 relative text-[11.5px] text-[#475569] border-[#CBE4FC]">
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="absolute top-3 right-3 text-[#8B9BB2] hover:text-[#1E293B] p-1 rounded-md cursor-pointer"
            aria-label="Close guide"
          >
            <X size={14} />
          </button>
          <div className="flex items-center gap-2 text-[13px] font-display font-bold text-[#1E293B] mb-2.5">
            <Sliders size={14} className="text-[#1E7AD8]" />
            <span>Quick Guide</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-3 bg-[#F4F9FE] rounded-[10px] border border-[#E2ECF6]">
              <strong className="text-[#1E293B] block mb-0.5">Synced Zoom</strong>
              Drag horizontally on any plot to zoom all three together.
            </div>
            <div className="p-3 bg-[#F4F9FE] rounded-[10px] border border-[#E2ECF6]">
              <strong className="text-[#1E293B] block mb-0.5">Mel Spectrogram</strong>
              64 bands (0–8 kHz) highlighting formant energy.
            </div>
            <div className="p-3 bg-[#F4F9FE] rounded-[10px] border border-[#E2ECF6]">
              <strong className="text-[#1E293B] block mb-0.5">Pitch (F0)</strong>
              pYIN tracking; gaps indicate pauses or unvoiced sound.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaboratoryHeader;
