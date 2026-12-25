import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Activity,
  Download,
  Calendar,
  User,
  Clock,
  Sparkles,
} from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import { assessmentApi, type AssessmentDetailResponse } from '../../services/assessmentApi';

interface AssessmentIdentityProps {
  assessment: AssessmentDetailResponse;
  isEvaluated: boolean;
  isProcessing: boolean;
  onRunInference?: () => void;
}

export const AssessmentIdentity: React.FC<AssessmentIdentityProps> = ({
  assessment,
  isEvaluated,
  isProcessing,
  onRunInference,
}) => {
  const formattedAge = `${assessment.age_years}y ${assessment.age_months}m`;

  return (
    <div className="space-y-4">
      {/* Top Action Strip — Professional Prosoda Gradient Primary CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2ECF6]">
        <div className="flex items-center gap-2 text-[12px] text-[#64748B]">
          <Link
            to="/assessments"
            className="inline-flex items-center gap-1.5 font-semibold text-[#64748B] hover:text-[#1E7AD8] transition-colors no-underline"
          >
            <ArrowLeft size={13} strokeWidth={2.2} />
            <span>Assessments</span>
          </Link>
          <span className="text-[#CBDCEE]">/</span>
          <span className="font-mono font-semibold text-[#1E293B]">{assessment.patient_id}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={assessmentApi.getExportCsvUrl(assessment.id)}
            download={`Prosoda_Screening_${assessment.assessment_reference}.csv`}
            className="btn-prosoda-secondary no-underline"
          >
            <Download size={13.5} strokeWidth={2} />
            <span>Export CSV</span>
          </a>

          <Link
            to={`/assessments/${assessment.id}/laboratory`}
            className="btn-prosoda-primary no-underline"
          >
            <Activity size={14} strokeWidth={2.2} />
            <span>Open Audio Laboratory</span>
          </Link>
        </div>
      </div>

      {/* Main Identity Card — Clean & Concise */}
      <div className="ingot-card px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-[#1E7AD8] bg-[#EDF6FE] px-2.5 py-0.5 rounded-full border border-[#CBE4FC]">
              {assessment.patient_id}
            </span>
            <span className="font-mono text-[11px] text-[#64748B] bg-[#F4F9FE] px-2.5 py-0.5 rounded-full border border-[#E2ECF6]">
              {assessment.assessment_reference}
            </span>
            <StatusBadge status={assessment.status} />
          </div>

          <h1 className="font-display text-[24px] font-extrabold text-[#1E293B] tracking-[-0.03em]">
            Speech Assessment Report
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F4F9FE] border border-[#E2ECF6] text-[#475569]">
            <User size={13} className="text-[#4DB3FA]" />
            <strong className="text-[#1E293B] font-semibold">
              {assessment.child_name || 'Anonymous'}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F4F9FE] border border-[#E2ECF6] text-[#475569] tabular-nums">
            <Clock size={13} className="text-[#4DB3FA]" />
            <strong className="text-[#1E293B] font-semibold">{formattedAge}</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[#F4F9FE] border border-[#E2ECF6] text-[#475569] tabular-nums">
            <Calendar size={13} className="text-[#4DB3FA]" />
            <strong className="text-[#1E293B] font-semibold">{assessment.assessment_date}</strong>
          </span>

          {!isEvaluated && onRunInference && (
            <button
              type="button"
              onClick={onRunInference}
              disabled={isProcessing}
              className="btn-prosoda-primary"
            >
              {isProcessing ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Run Screening</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssessmentIdentity;
