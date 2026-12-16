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
      {/* 1. Top Navigation & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3E9F1]">
        {/* Breadcrumb & Return Link */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link
            to="/assessments"
            className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-[#5145E8] transition-colors"
          >
            <ArrowLeft size={13} strokeWidth={2.2} />
            <span>Assessments</span>
          </Link>
          <span className="text-slate-300">/</span>
          <span className="font-mono font-medium text-slate-700">{assessment.patient_id}</span>
        </div>

        {/* Global Assessment Actions */}
        <div className="flex items-center gap-2">
          <Link
            to={`/assessments/${assessment.id}/laboratory`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#EEF0FF] text-[#5145E8] border border-[#D5DDE8] hover:bg-[#E3E7FE] transition-colors shadow-2xs"
          >
            <Activity size={13} strokeWidth={2.2} />
            <span>Open Audio Laboratory</span>
          </Link>

          <a
            href={assessmentApi.getExportCsvUrl(assessment.id)}
            download={`Aprixia_Screening_${assessment.assessment_reference}.csv`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-[#E3E9F1] hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <Download size={13} strokeWidth={2.2} />
            <span>Export CSV Report</span>
          </a>
        </div>
      </div>

      {/* 2. Main Identity Surface */}
      <div className="bg-white rounded-xl border border-[#E3E9F1] p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="font-mono text-xs font-bold text-[#5145E8] bg-[#EEF0FF] px-2.5 py-0.5 rounded-md border border-[#D5DDE8]">
              {assessment.patient_id}
            </span>
            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              Ref: {assessment.assessment_reference}
            </span>
            <StatusBadge status={assessment.status} />
          </div>

          <h1 className="text-2xl font-bold text-[#172235] tracking-tight">
            Speech Assessment Report
          </h1>

          <div className="flex flex-wrap items-center gap-y-1 gap-x-4 mt-2.5 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <User size={13} className="text-slate-400" />
              <span>
                Patient: <strong className="text-slate-900">{assessment.child_name || 'Anonymous Child'}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Clock size={13} className="text-slate-400" />
              <span>
                Age: <strong className="text-slate-900">{formattedAge}</strong>
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Calendar size={13} className="text-slate-400" />
              <span>
                Assessment Date: <strong className="text-slate-900">{assessment.assessment_date}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Inference Action when pending */}
        {!isEvaluated && onRunInference && (
          <button
            type="button"
            onClick={onRunInference}
            disabled={isProcessing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5145E8] hover:bg-[#4335CE] text-white text-xs font-bold shadow-sm transition disabled:opacity-50 shrink-0"
          >
            {isProcessing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Extracting Features...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Run ML Screening Pipeline</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default AssessmentIdentity;
