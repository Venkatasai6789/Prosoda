import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  HelpCircle,
  X,
  Sliders,
} from 'lucide-react';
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
      {/* Breadcrumb & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E9F1]">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            to={`/assessments/${assessment.id}`}
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#5145E8] transition-colors"
          >
            <ArrowLeft size={13} strokeWidth={2.2} />
            <span>Speech Assessment Report</span>
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-mono text-slate-600 font-medium">
            {assessment.assessment_reference}
          </span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-900 font-semibold">Audio Analysis Laboratory</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHelp(!showHelp)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-[#E3E9F1] hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <HelpCircle size={13} />
            <span>Laboratory Guide</span>
          </button>

          {downloadUrl && (
            <a
              href={downloadUrl}
              download={selectedRecordingFilename || 'recording.wav'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF0FF] text-[#5145E8] border border-[#D5DDE8] hover:bg-[#E3E7FE] transition-colors shadow-2xs"
            >
              <Download size={13} strokeWidth={2.2} />
              <span>Download Audio</span>
            </a>
          )}
        </div>
      </div>

      {/* Laboratory Title & Patient Identity Strip */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs font-bold text-[#5145E8] bg-[#EEF0FF] px-2.5 py-0.5 rounded-md border border-[#D5DDE8]">
              {assessment.patient_id}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Ref: <strong className="text-slate-800 font-mono">{assessment.assessment_reference}</strong>
            </span>
          </div>

          <h1 className="text-xl font-bold text-[#172235] tracking-tight">
            Audio Analysis Laboratory
          </h1>

          <p className="text-xs text-slate-500 mt-1">
            Patient: <strong className="text-slate-800">{assessment.child_name || 'Anonymous Child'}</strong> ({formattedAge})
            {selectedRecordingFilename && (
              <>
                {' '}• Active Recording: <strong className="text-slate-800 font-mono">{selectedRecordingFilename}</strong>
              </>
            )}
          </p>
        </div>
      </div>

      {/* Expandable Laboratory Guide Modal / Card */}
      {showHelp && (
        <div className="bg-white border border-[#D5DDE8] rounded-xl p-5 shadow-md relative text-xs text-slate-700 space-y-3">
          <button
            type="button"
            onClick={() => setShowHelp(false)}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-md"
          >
            <X size={15} />
          </button>

          <div className="flex items-center gap-2 text-sm font-bold text-[#172235]">
            <Sliders size={16} className="text-[#5145E8]" />
            <span>Interactive Acoustic Inspection Guide</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-3 bg-[#F7F9FC] rounded-lg border border-[#E3E9F1]">
              <strong className="text-slate-900 block mb-1">1. Synchronized Time Zoom</strong>
              <p className="text-slate-600 text-[11.5px] leading-relaxed">
                Click and drag horizontally across any chart (Waveform, Spectrogram, or Pitch) to select a time interval. All three visualizations will instantly zoom to the exact same interval.
              </p>
            </div>

            <div className="p-3 bg-[#F7F9FC] rounded-lg border border-[#E3E9F1]">
              <strong className="text-slate-900 block mb-1">2. Log-Mel Spectrogram</strong>
              <p className="text-slate-600 text-[11.5px] leading-relaxed">
                Displays 64 Mel-frequency spectral bands up to 8,000 Hz. Warmer colors (yellow/green) indicate higher acoustic power, highlighting formant transitions and spectral energy distribution.
              </p>
            </div>

            <div className="p-3 bg-[#F7F9FC] rounded-lg border border-[#E3E9F1]">
              <strong className="text-slate-900 block mb-1">3. Pitch Contour & Features</strong>
              <p className="text-slate-600 text-[11.5px] leading-relaxed">
                Fundamental frequency (F0) tracking via probabilistic YIN (pYIN). Gaps represent unvoiced phonemes or pauses. Inspect Jitter, Shimmer, and HNR in the right panel.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LaboratoryHeader;
