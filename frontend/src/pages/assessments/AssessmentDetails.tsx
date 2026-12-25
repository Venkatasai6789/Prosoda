import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';
import {
  assessmentApi,
  type AssessmentDetailResponse,
  type AssessmentResultsResponse,
} from '../../services/assessmentApi';

import AssessmentIdentity from '../../components/results/AssessmentIdentity';
import ScreeningOutcome from '../../components/results/ScreeningOutcome';
import EvaluationMetrics from '../../components/results/EvaluationMetrics';
import AcousticProfileSection from '../../components/results/AcousticProfileSection';
import UtteranceEvaluationTable from '../../components/results/UtteranceEvaluationTable';
import ClinicalAdvisory from '../../components/results/ClinicalAdvisory';

export const AssessmentDetails: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<AssessmentDetailResponse | null>(null);
  const [results, setResults] = useState<AssessmentResultsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!assessmentId) return;
    let active = true;

    Promise.all([
      assessmentApi.getAssessment(assessmentId),
      assessmentApi.getResults(assessmentId).catch(() => null),
    ])
      .then(([assData, resData]) => {
        if (!active) return;
        setAssessment(assData);
        setResults(resData);
        setIsLoading(false);
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err.message || 'Assessment record could not be retrieved.');
        setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [assessmentId]);

  const refreshAssessment = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const [assData, resData] = await Promise.all([
        assessmentApi.getAssessment(id),
        assessmentApi.getResults(id).catch(() => null),
      ]);
      setAssessment(assData);
      setResults(resData);
    } catch (err: any) {
      setError(err.message || 'Assessment record could not be retrieved.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunInference = async () => {
    if (!assessmentId) return;
    setIsProcessing(true);
    setError(null);
    try {
      await assessmentApi.processAssessment(assessmentId);
      await refreshAssessment(assessmentId);
    } catch (err: any) {
      setError(err.message || 'Inference processing failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#1E7AD8] border-t-transparent rounded-full animate-spin mb-3.5" />
        <span className="text-xs font-semibold text-slate-600 tracking-wide">
          Loading Clinical Assessment Report...
        </span>
      </main>
    );
  }

  if (error || !assessment) {
    return (
      <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="workspace-top-bar">
          <button
            type="button"
            className="back-nav-btn"
            onClick={() => navigate('/assessments')}
          >
            <ArrowLeft size={14} />
            <span>Return to Assessments</span>
          </button>
        </div>

        <div className="p-8 max-w-lg mx-auto text-center bg-white rounded-xl border border-[#E2EAF4] shadow-xs mt-6">
          <div className="w-10 h-10 rounded-full bg-[#FBF1F3] border border-[#FCA5A5] flex items-center justify-center mx-auto text-[#9E3342] mb-3">
            <AlertCircle size={20} />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1.5">
            Unable to Retrieve Assessment
          </h3>
          <p className="text-xs text-slate-600 mb-5 leading-relaxed">
            {error || 'The requested clinical assessment record could not be found.'}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              onClick={() => assessmentId && refreshAssessment(assessmentId)}
            >
              <RotateCcw size={12} className="inline mr-1" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              className="px-3.5 py-1.5 rounded-lg bg-[#1E7AD8] hover:bg-[#1665BA] text-white text-xs font-semibold transition"
              onClick={() => navigate('/assessments')}
            >
              Back to Archive
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isEvaluated = Boolean(
    results && results.mean_score !== undefined && results.mean_score !== null
  );
  const meanScore = results?.mean_score ?? assessment.mean_score ?? 0;
  const riskLabel = results?.risk_label ?? assessment.risk_label ?? 'Pending Evaluation';
  const totalRecordings = assessment.recordings?.length || 0;
  const utterancesEvaluated = results?.utterances_evaluated || (isEvaluated ? totalRecordings : 0);

  return (
    <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
      {/* 1. Assessment Identity Header */}
      <AssessmentIdentity
        assessment={assessment}
        isEvaluated={isEvaluated}
        isProcessing={isProcessing}
        onRunInference={handleRunInference}
      />

      {/* 2. Screening Outcome Section */}
      {isEvaluated && (
        <ScreeningOutcome
          meanScore={meanScore}
          riskLabel={riskLabel}
          actionText={results?.action_text ?? assessment.action_text}
          utterancesEvaluated={utterancesEvaluated}
        />
      )}

      {/* 3. Evaluation Summary Metrics */}
      {isEvaluated && results && (
        <EvaluationMetrics
          utterancesEvaluated={utterancesEvaluated}
          totalRecordings={totalRecordings}
          medianScore={results.median_score}
          minScore={results.min_score}
          maxScore={results.max_score}
          tokenInconsistency={results.token_inconsistency ?? assessment.token_inconsistency}
        />
      )}

      {/* 4. Multi-Dimensional Acoustic Profile Section (Balanced Radar Panels + Tables) */}
      {isEvaluated && results?.acoustic_profile && (
        <AcousticProfileSection
          dimensions={results.acoustic_profile}
          tdBaselines={results.td_baselines}
          patientLabel={`Patient ${assessment.patient_id}`}
        />
      )}

      {/* 5. Utterance-Level Evaluation Breakdown */}
      <UtteranceEvaluationTable
        assessmentId={assessment.id}
        recordings={assessment.recordings || []}
      />

      {/* 6. Clinical Advisory Subcard */}
      <ClinicalAdvisory />
    </main>
  );
};

export default AssessmentDetails;
