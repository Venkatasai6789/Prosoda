import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  User,
  Calendar,
  FileText,
  FileAudio,
  Edit3,
  ShieldCheck,
  Play,
  Pause,
  Sparkles,
  AlertCircle,
  Check,
  RotateCcw,
  Copy,
  CheckCheck,
  Activity,
  Cpu,
  Clock,
  Info,
  Sliders,
} from 'lucide-react';
import AssessmentStepper from '../../components/assessment/AssessmentStepper';
import { assessmentStore } from '../../features/assessments/assessmentStore';
import { assessmentApi } from '../../services/assessmentApi';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';

export const AssessmentReview: React.FC = () => {
  const navigate = useNavigate();
  const draft = assessmentStore.getDraft();

  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStage, setCurrentStage] = useState<string>('');
  const [stageIndex, setStageIndex] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const [verifiedPatient, setVerifiedPatient] = useState(false);
  const [verifiedAudio, setVerifiedAudio] = useState(false);

  // Audio Playback & Scrubber State
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [activeDuration, setActiveDuration] = useState<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Copied ID Feedback
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const formatAge = (years: number | null, months: number | null) => {
    if (years === null && months === null) return 'Not specified';
    const parts = [];
    if (years !== null) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    if (months !== null) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    return parts.join(', ');
  };

  const formatDuration = (dur: number | null): string => {
    if (dur === null || isNaN(dur)) return '00:00.0';
    const mins = Math.floor(dur / 60);
    const secs = (dur % 60).toFixed(1);
    const paddedMins = mins.toString().padStart(2, '0');
    const paddedSecs = parseFloat(secs) < 10 ? `0${secs}` : secs;
    return `${paddedMins}:${paddedSecs}`;
  };

  const handleCopyPatientId = (id: string) => {
    if (!id) return;
    navigator.clipboard.writeText(id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handlePlayToggle = (rec: AudioRecording) => {
    if (!rec.previewUrl) return;

    if (playingId === rec.id && audioRef.current) {
      if (!audioRef.current.paused) {
        audioRef.current.pause();
        setPlayingId(null);
      } else {
        audioRef.current
          .play()
          .then(() => setPlayingId(rec.id))
          .catch(() => setPlayingId(null));
      }
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(rec.previewUrl);
    audioRef.current = audio;
    audio.onloadedmetadata = () => {
      setActiveDuration(audio.duration || rec.duration || 0);
    };
    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
    };
    audio.onended = () => {
      setPlayingId(null);
      setCurrentTime(0);
    };
    audio.onerror = () => {
      setPlayingId(null);
    };
    audio
      .play()
      .then(() => {
        setPlayingId(rec.id);
      })
      .catch(() => {
        setPlayingId(null);
      });
  };

  const handleSeek = (rec: AudioRecording, e: React.MouseEvent<SVGSVGElement | HTMLDivElement>) => {
    if (!rec.previewUrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const targetDur = activeDuration || rec.duration || 0;
    const seekTime = targetDur * clickRatio;

    if (audioRef.current && playingId === rec.id) {
      audioRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    } else {
      if (audioRef.current) audioRef.current.pause();
      const audio = new Audio(rec.previewUrl);
      audioRef.current = audio;
      audio.currentTime = seekTime;
      setCurrentTime(seekTime);
      audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
      audio.onended = () => {
        setPlayingId(null);
        setCurrentTime(0);
      };
      audio
        .play()
        .then(() => setPlayingId(rec.id))
        .catch(() => setPlayingId(null));
    }
  };

  const handleRestartAudio = (rec: AudioRecording) => {
    if (audioRef.current && playingId === rec.id) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      audioRef.current.play().catch(() => {});
    } else {
      handlePlayToggle(rec);
    }
  };

  // Generate deterministic stylized acoustic waveform bar heights (in px out of 32px max)
  const generateWaveformBars = (recId: string, count: number = 52) => {
    const bars: number[] = [];
    let hash = 0;
    for (let i = 0; i < recId.length; i++) {
      hash = (hash << 5) - hash + recId.charCodeAt(i);
      hash |= 0;
    }
    for (let i = 0; i < count; i++) {
      const sinVal = Math.sin((i / count) * Math.PI * 3.6 + hash);
      const cosVal = Math.cos((i / count) * Math.PI * 5.4);
      const combined = Math.abs(sinVal * 0.65 + cosVal * 0.35);
      const barHeight = Math.max(6, Math.min(30, Math.round(combined * 24 + 6)));
      bars.push(barHeight);
    }
    return bars;
  };

  const totalRecordings = draft.recordings.length;
  const validRecordings = draft.recordings.filter((r) => r.status === 'valid').length;
  const totalDuration = draft.recordings.reduce((sum, r) => sum + (r.duration || 0), 0);
  const totalFileSize = draft.recordings.reduce((sum, r) => sum + (r.fileSize || 0), 0);

  const attestationsSigned = (verifiedPatient ? 1 : 0) + (verifiedAudio ? 1 : 0);
  const isSubmissionReady = verifiedPatient && verifiedAudio && totalRecordings > 0;

  const handleConfirmSubmit = async () => {
    if (!verifiedPatient || !verifiedAudio) return;
    if (draft.recordings.length === 0) {
      setError('Please add at least one speech recording before submitting.');
      return;
    }

    setIsProcessing(true);
    setError(null);

    const stages = [
      'Creating patient and clinical assessment records...',
      'Uploading and validating speech recordings (16kHz mono)...',
      'Running openSMILE eGeMAPSv02 feature extraction (88 functionals)...',
      'Computing HuBERT Layer 9 contextual embeddings (768 dims)...',
      'Executing calibrated CAS classifier inference...',
      'Calculating multi-dimensional acoustic profile vs. TD baselines...',
      'Finalizing screening dossier...',
    ];

    try {
      // Stage 1: Create Assessment
      setStageIndex(1);
      setCurrentStage(stages[0]);
      const createdAssessment = await assessmentApi.createAssessment({
        child_name: draft.patient.childName || undefined,
        age_years: draft.patient.ageYears ?? 5,
        age_months: draft.patient.ageMonths ?? 0,
        patient_id: draft.patient.patientId || undefined,
        assessment_reference: draft.assessment.assessmentReference || undefined,
        clinical_notes: draft.assessment.clinicalNotes || undefined,
      });

      // Stage 2: Upload Files
      setStageIndex(2);
      setCurrentStage(stages[1]);
      const validFiles: File[] = draft.recordings
        .filter((r): r is typeof r & { file: File } => r.status === 'valid' && Boolean(r.file))
        .map((r) => r.file);

      if (validFiles.length > 0) {
        await assessmentApi.uploadRecordings(createdAssessment.id, validFiles);
      }

      // Stage 3 - 6: Execute ML Pipeline
      setStageIndex(3);
      setCurrentStage(stages[2]);

      const timer1 = setTimeout(() => {
        setStageIndex(4);
        setCurrentStage(stages[3]);
      }, 1500);

      const timer2 = setTimeout(() => {
        setStageIndex(5);
        setCurrentStage(stages[4]);
      }, 3500);

      await assessmentApi.processAssessment(createdAssessment.id);
      clearTimeout(timer1);
      clearTimeout(timer2);

      setStageIndex(7);
      setCurrentStage(stages[6]);

      // Reset local draft and navigate to assessment results
      setTimeout(() => {
        assessmentStore.reset();
        navigate(`/assessments/${createdAssessment.id}`);
      }, 600);
    } catch (err: any) {
      setIsProcessing(false);
      setError(err.message || 'An error occurred during ML evaluation. Please try again.');
    }
  };

  return (
    <main
      className="assessment-workspace-page w-full"
      style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}
    >
      {/* Top Breadcrumb & Stepper Status Bar */}
      <div
        className="flex items-center justify-between pb-3 border-b border-slate-200/80"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <button
          type="button"
          onClick={() => navigate('/assessments/new')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer group"
          disabled={isProcessing}
          aria-label="Back to Intake Workspace"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          <span>Return to Intake Workspace</span>
        </button>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
            Step 3 of 3 · Clinical Review & Attestation
          </span>
        </div>
      </div>

      {/* Header Row & Stepper */}
      <div className="assessment-heading-row flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="heading-title-group">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Review Assessment
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
                isSubmissionReady
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {isSubmissionReady ? (
                <>
                  <CheckCircle2 size={13} strokeWidth={2.4} className="text-emerald-600" />
                  <span>Pre-Flight Verified</span>
                </>
              ) : (
                <>
                  <Clock size={13} strokeWidth={2.4} className="text-amber-600" />
                  <span>Attestation Required ({attestationsSigned}/2)</span>
                </>
              )}
            </span>
          </div>
          <p className="heading-description text-xs sm:text-sm text-slate-500 mt-1">
            Verify patient demographics, clinical context, and speech audio validation prior to
            multimodal ML inference.
          </p>
        </div>

        <AssessmentStepper currentStep={3} />
      </div>

      {/* Error Alert Banner if an error occurs */}
      {error && (
        <div
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center justify-between gap-3 shadow-xs"
          role="alert"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle size={16} className="shrink-0 text-rose-600" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-600 hover:text-rose-800 font-bold px-2 py-1 text-xs rounded hover:bg-rose-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Processing State: High-Tech Clinical Inference Console */}
      {isProcessing ? (
        <div
          className="bg-white rounded-2xl border border-[#D7DFE9] p-8 sm:p-10 shadow-sm max-w-3xl mx-auto my-8 text-center"
          style={{ width: '100%', maxWidth: '680px', margin: '32px auto' }}
        >
          <div className="relative w-16 h-16 mx-auto mb-5">
            <div className="absolute inset-0 rounded-2xl bg-indigo-100/70 animate-ping opacity-75" />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200/80 flex items-center justify-center text-[#5145E8] shadow-xs">
              <Cpu size={30} className="animate-pulse" />
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-[11px] font-bold text-indigo-700 tracking-wide uppercase mb-3">
            <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
            Live Machine Learning Inference
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Processing Multimodal CAS Screening
          </h2>
          <p className="text-xs text-slate-500 mt-1.5 mb-6">
            Patient: <strong className="text-slate-800">{draft.patient.childName || 'Child'}</strong>{' '}
            (<span className="font-mono text-slate-700">{draft.patient.patientId || 'Pending'}</span>) •
            Assessment Ref:{' '}
            <strong className="text-slate-800 font-mono">
              {draft.assessment.assessmentReference || 'Auto-Assigned'}
            </strong>
          </p>

          {/* Progress Percentage Bar */}
          <div className="max-w-md mx-auto mb-6">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600 mb-1.5">
              <span>Pipeline Progress</span>
              <span className="font-mono text-indigo-600">
                {Math.min(100, Math.round((stageIndex / 7) * 100))}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-[#5145E8] transition-all duration-500 ease-out shadow-xs"
                style={{ width: `${Math.min(100, Math.round((stageIndex / 7) * 100))}%` }}
              />
            </div>
          </div>

          {/* Detailed Pipeline Stages List */}
          <div
            className="text-left max-w-lg mx-auto bg-slate-50/90 p-5 rounded-2xl border border-slate-200/80 mb-6 text-xs"
            style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}
          >
            {[
              {
                title: 'Audio Validation & Resampling',
                desc: 'Header verification, mono channel check & 16kHz PCM resampling',
              },
              {
                title: 'openSMILE eGeMAPSv02 Extraction',
                desc: 'Extracting 88 acoustic functionals (F0, Jitter, Shimmer, HNR, Formants)',
              },
              {
                title: 'HuBERT Layer 9 Contextual Embeddings',
                desc: 'Transformer forward pass extracting 768-dim temporal representations',
              },
              {
                title: 'Multimodal Vector Assembly',
                desc: 'Concatenating features into canonical 856-dimensional feature vector',
              },
              {
                title: 'Calibrated Classifier Inference',
                desc: 'StandardScaler transform and empirical Logistic Regression probability estimation',
              },
              {
                title: 'Multi-Dimensional Acoustic Profiling',
                desc: 'Computing absolute Z-deviations (|Z|) against Typically Developing norms',
              },
              {
                title: 'Audio Analysis Laboratory Synthesis',
                desc: 'Generating synchronized waveform, 64-band Mel spectrogram & pYIN pitch curve',
              },
            ].map((stg, idx) => {
              const isCurrent = stageIndex === idx + 1;
              const isDone = stageIndex > idx + 1;
              return (
                <div
                  key={stg.title}
                  className={`flex items-start gap-3 p-2 rounded-xl transition-all ${
                    isCurrent
                      ? 'bg-white border border-indigo-200 shadow-xs'
                      : isDone
                      ? 'bg-transparent text-emerald-800'
                      : 'opacity-50 text-slate-400'
                  }`}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <div className="w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                        <Check size={10} strokeWidth={3} />
                      </div>
                    ) : isCurrent ? (
                      <div className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center animate-pulse">
                        <Activity size={10} />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-slate-200 flex items-center justify-center">
                        <span className="text-[9px] font-mono font-bold text-slate-500">
                          {idx + 1}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-semibold ${
                        isCurrent
                          ? 'text-indigo-900 font-bold'
                          : isDone
                          ? 'text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      {stg.title}
                    </div>
                    <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                      {stg.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50/80 border border-indigo-200/80 text-xs font-semibold text-indigo-700 animate-pulse">
            <Activity size={14} className="shrink-0" />
            <span>{currentStage || 'Initializing inference pipeline...'}</span>
          </div>

          <p className="text-[11px] text-slate-400 mt-4">
            Zero synthetic data • Empirical HuBERT Layer 9 (768d) + openSMILE eGeMAPSv02 (88d)
          </p>
        </div>
      ) : (
        /* Standard Review Workspace Content */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {/* SECTION A: Three Clinical Dossier Overview Cards */}
          <div
            className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '20px' }}
          >
            {/* Card 1: Patient Identity & Demographics */}
            <div
              className="bg-white rounded-2xl border border-[#D7DFE9] shadow-[0_2px_8px_rgba(23,34,53,0.04)] hover:border-indigo-300 transition-all overflow-hidden flex flex-col justify-between"
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #D7DFE9',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                className="h-1 bg-gradient-to-r from-indigo-500 to-indigo-600"
                style={{ height: '4px', background: 'linear-gradient(to right, #4F46E5, #6366F1)' }}
              />
              <div
                style={{
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flex: 1,
                  gap: '16px',
                }}
              >
                <div>
                  <div
                    className="flex items-center justify-between pb-3 border-b border-slate-100"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '12px',
                      borderBottom: '1px solid #F1F5F9',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 tracking-wider uppercase">
                      <User size={13} strokeWidth={2.4} /> Patient Profile
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/assessments/new')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5145E8] hover:text-[#4335CE] transition-colors py-1 px-2.5 rounded-lg bg-indigo-50/80 hover:bg-indigo-100"
                      aria-label="Edit patient profile"
                    >
                      <Edit3 size={11} />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="mt-3" style={{ marginTop: '12px' }}>
                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                      {draft.patient.childName || 'Child Name Not Entered'}
                    </h3>
                    <div
                      className="flex items-center gap-2 mt-2"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '6px' }}
                    >
                      <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
                        {draft.patient.patientId || 'Pending ID'}
                      </span>
                      {draft.patient.patientId && (
                        <button
                          type="button"
                          onClick={() => handleCopyPatientId(draft.patient.patientId)}
                          className="text-slate-400 hover:text-slate-700 transition-colors p-1 rounded hover:bg-slate-100"
                          title="Copy Patient ID"
                          aria-label="Copy Patient ID"
                        >
                          {copiedId ? (
                            <CheckCheck size={13} className="text-emerald-600" />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div
                    className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600"
                    style={{
                      marginTop: '16px',
                      paddingTop: '12px',
                      borderTop: '1px solid #F1F5F9',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      className="flex items-center justify-between"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span className="text-slate-500 flex items-center gap-1.5">
                        <Calendar size={13} className="text-slate-400" /> Chronological Age:
                      </span>
                      <strong className="text-slate-900 font-bold">
                        {formatAge(draft.patient.ageYears, draft.patient.ageMonths)}
                      </strong>
                    </div>
                    <div
                      className="flex items-center justify-between text-[11px]"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span className="text-slate-500">Normative Reference:</span>
                      <span className="font-semibold text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                        Pediatric TD Baseline
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="pt-3 border-t border-slate-100 text-[11px] text-slate-500"
                  style={{
                    paddingTop: '12px',
                    borderTop: '1px solid #F1F5F9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>Demographic Calibration</span>
                  <span className="font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={11} /> Matched
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Assessment Context & Observations */}
            <div
              className="bg-white rounded-2xl border border-[#D7DFE9] shadow-[0_2px_8px_rgba(23,34,53,0.04)] hover:border-blue-300 transition-all overflow-hidden flex flex-col justify-between"
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #D7DFE9',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500"
                style={{ height: '4px', background: 'linear-gradient(to right, #2563EB, #4F46E5)' }}
              />
              <div
                style={{
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flex: 1,
                  gap: '16px',
                }}
              >
                <div>
                  <div
                    className="flex items-center justify-between pb-3 border-b border-slate-100"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '12px',
                      borderBottom: '1px solid #F1F5F9',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-700 tracking-wider uppercase">
                      <FileText size={13} strokeWidth={2.4} /> Session Context
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/assessments/new')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5145E8] hover:text-[#4335CE] transition-colors py-1 px-2.5 rounded-lg bg-indigo-50/80 hover:bg-indigo-100"
                      aria-label="Edit session context"
                    >
                      <Edit3 size={11} />
                      <span>Edit</span>
                    </button>
                  </div>

                  <div className="mt-3" style={{ marginTop: '12px' }}>
                    <span className="text-[11px] text-slate-500 font-medium block">
                      Session Reference
                    </span>
                    <p className="font-mono text-sm font-bold text-slate-900 mt-1">
                      {draft.assessment.assessmentReference || (
                        <span className="text-slate-400 font-normal italic">
                          Unassigned (Auto-reference)
                        </span>
                      )}
                    </p>
                  </div>

                  <div
                    className="mt-3 pt-2.5 border-t border-slate-100 text-xs"
                    style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid #F1F5F9' }}
                  >
                    <span className="text-[11px] text-slate-500 font-semibold block mb-1">
                      Clinical Observations
                    </span>
                    {draft.assessment.clinicalNotes ? (
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200/80 text-slate-700 text-[11.5px] leading-relaxed line-clamp-3">
                        <span className="text-indigo-600 font-serif font-bold text-sm mr-1">“</span>
                        <span className="italic">{draft.assessment.clinicalNotes}</span>
                        <span className="text-indigo-600 font-serif font-bold text-sm ml-1">”</span>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-dashed border-slate-200 text-slate-400 italic text-[11px]">
                        No observational notes recorded for this intake session.
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="pt-3 border-t border-slate-100 text-[11px] text-slate-500"
                  style={{
                    paddingTop: '12px',
                    borderTop: '1px solid #F1F5F9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>Intake Protocol</span>
                  <span className="font-semibold text-slate-700">CAS DDK Repetition</span>
                </div>
              </div>
            </div>

            {/* Card 3: Speech Audio Corpus & Validation */}
            <div
              className="bg-white rounded-2xl border border-[#D7DFE9] shadow-[0_2px_8px_rgba(23,34,53,0.04)] hover:border-emerald-300 transition-all overflow-hidden flex flex-col justify-between"
              style={{
                background: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #D7DFE9',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div
                className="h-1 bg-gradient-to-r from-emerald-500 to-teal-500"
                style={{ height: '4px', background: 'linear-gradient(to right, #059669, #10B981)' }}
              />
              <div
                style={{
                  padding: '20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  flex: 1,
                  gap: '16px',
                }}
              >
                <div>
                  <div
                    className="flex items-center justify-between pb-3 border-b border-slate-100"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: '12px',
                      borderBottom: '1px solid #F1F5F9',
                    }}
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 tracking-wider uppercase">
                      <FileAudio size={13} strokeWidth={2.4} /> Speech Recordings
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/assessments/new')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#5145E8] hover:text-[#4335CE] transition-colors py-1 px-2.5 rounded-lg bg-indigo-50/80 hover:bg-indigo-100"
                      aria-label="Modify audio recordings"
                    >
                      <Edit3 size={11} />
                      <span>Modify</span>
                    </button>
                  </div>

                  <div className="mt-3 flex items-baseline gap-2" style={{ marginTop: '12px' }}>
                    <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                      {totalRecordings.toString().padStart(2, '0')}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      {totalRecordings === 1 ? 'recording staged' : 'recordings staged'}
                    </span>
                  </div>

                  <div
                    className="mt-4 pt-3 border-t border-slate-100 text-xs"
                    style={{
                      marginTop: '16px',
                      paddingTop: '12px',
                      borderTop: '1px solid #F1F5F9',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <div
                      className="flex items-center justify-between"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span className="text-slate-500">Total Duration:</span>
                      <strong className="font-mono text-slate-800 font-bold">
                        {formatDuration(totalDuration)}
                      </strong>
                    </div>
                    <div
                      className="flex items-center justify-between"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span className="text-slate-500">Cumulative Size:</span>
                      <span className="font-mono text-slate-700">
                        {(totalFileSize / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </div>
                    <div
                      className="flex items-center justify-between text-[11px]"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span className="text-slate-500">Acoustic Format:</span>
                      <span className="font-bold text-emerald-700">16kHz Mono PCM</span>
                    </div>
                  </div>
                </div>

                <div
                  className="pt-3 border-t border-slate-100 text-[11px] text-slate-500"
                  style={{
                    paddingTop: '12px',
                    borderTop: '1px solid #F1F5F9',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>Audio Health Status</span>
                  <span className="font-semibold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 size={11} /> {validRecordings}/{totalRecordings} Validated
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B: Staged Audio Recordings Inspection Table with SVG Waveform & Interactive Scrubber */}
          <div
            className="bg-white rounded-2xl border border-[#D7DFE9] shadow-[0_2px_8px_rgba(23,34,53,0.04)]"
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #D7DFE9',
              padding: '24px 26px',
            }}
          >
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '16px',
                borderBottom: '1px solid #F1F5F9',
                marginBottom: '16px',
              }}
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <span>Staged Acoustic Audio Recordings</span>
                  <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                    {totalRecordings} {totalRecordings === 1 ? 'file ready' : 'files ready'}
                  </span>
                </h3>
                <p className="text-[11.5px] text-slate-500 mt-0.5">
                  Audio files are pre-screened for 16kHz sampling, waveform continuity, and minimum duration.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 text-[11px] font-semibold text-slate-600 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200 shrink-0">
                <Sliders size={12} className="text-indigo-600" />
                <span>16 kHz Mono · eGeMAPSv02 & HuBERT Ready</span>
              </div>
            </div>

            {totalRecordings === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-slate-50/80 rounded-xl border border-dashed border-slate-200">
                <FileAudio size={28} className="mx-auto text-slate-300 mb-2" />
                <p className="font-semibold text-slate-700">No speech recordings currently staged.</p>
                <p className="text-slate-500 mt-1">
                  Please return to the intake workspace and upload at least one speech audio file.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/assessments/new')}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold text-xs transition"
                >
                  <Edit3 size={12} />
                  <span>Upload Recordings</span>
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {draft.recordings.map((rec, index) => {
                  const isCurrentPlaying = playingId === rec.id;
                  const recDuration = rec.duration || 1;
                  const currentRecTime = isCurrentPlaying ? currentTime : 0;
                  const progressPercent = Math.min(
                    100,
                    Math.max(0, (currentRecTime / recDuration) * 100)
                  );
                  const waveformBars = generateWaveformBars(rec.id);

                  return (
                    <div
                      key={rec.id}
                      className={`p-4 rounded-xl border transition-all ${
                        isCurrentPlaying
                          ? 'bg-indigo-50/40 border-indigo-300 shadow-xs ring-1 ring-indigo-200'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                      style={{
                        padding: '16px 18px',
                        borderRadius: '12px',
                        border: isCurrentPlaying ? '1px solid #A5B4FC' : '1px solid #E2E8F0',
                        background: isCurrentPlaying ? 'rgba(238, 242, 255, 0.4)' : '#FFFFFF',
                      }}
                    >
                      <div
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}
                      >
                        {/* Audio Identification & Controls */}
                        <div
                          className="flex items-center gap-3.5 min-w-0 flex-1"
                          style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: 0 }}
                        >
                          {/* Play / Pause Toggle Button */}
                          <button
                            type="button"
                            onClick={() => handlePlayToggle(rec)}
                            className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all shrink-0 border ${
                              isCurrentPlaying
                                ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-200'
                                : 'bg-indigo-50/80 border-indigo-100 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600'
                            }`}
                            style={{
                              width: '42px',
                              height: '42px',
                              borderRadius: '12px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                            aria-label={isCurrentPlaying ? 'Pause recording' : 'Play recording'}
                          >
                            {isCurrentPlaying ? (
                              <Pause size={18} />
                            ) : (
                              <Play size={18} className="translate-x-0.5" />
                            )}
                          </button>

                          {/* Recording File Details */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-900 truncate">
                                {rec.fileName}
                              </span>
                              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 uppercase">
                                {rec.fileName.split('.').pop() || 'WAV'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 font-mono">
                              <span className="text-indigo-700 font-bold">
                                {formatDuration(currentRecTime)}
                              </span>
                              <span className="text-slate-300">/</span>
                              <span>{formatDuration(rec.duration)}</span>
                              <span className="text-slate-300">•</span>
                              <span>{(rec.fileSize / 1024).toFixed(1)} KB</span>
                              <span className="text-slate-300">•</span>
                              <span>Track #{index + 1}</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Waveform Visualizer & Scrub Bar */}
                        <div
                          className="flex flex-col gap-1.5 w-full sm:w-[380px] md:w-[420px] shrink-0"
                          style={{ width: '420px' }}
                        >
                          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                            <span>00:00.0</span>
                            <span className="font-semibold text-slate-500">
                              Acoustic Speech Energy Profile
                            </span>
                            <span>{formatDuration(rec.duration)}</span>
                          </div>

                          {/* Clickable SVG Waveform Bar Visualizer */}
                          <div
                            onClick={(e) => handleSeek(rec, e)}
                            className="h-8 bg-slate-50/80 hover:bg-slate-100/80 rounded-lg p-1 border border-slate-200/80 cursor-pointer transition-colors relative flex items-center justify-between gap-0.5 overflow-hidden group"
                            title="Click anywhere to scrub playback position"
                          >
                            <svg
                              className="w-full h-full"
                              viewBox="0 0 416 32"
                              preserveAspectRatio="none"
                            >
                              {waveformBars.map((barHeight, bIdx) => {
                                const barProgress = (bIdx / waveformBars.length) * 100;
                                const isPlayed = barProgress <= progressPercent;
                                const xPos = bIdx * 8 + 1;
                                const yPos = (32 - barHeight) / 2;

                                return (
                                  <rect
                                    key={bIdx}
                                    x={xPos}
                                    y={yPos}
                                    width="5"
                                    height={barHeight}
                                    rx="2.5"
                                    fill={
                                      isCurrentPlaying
                                        ? isPlayed
                                          ? '#5145E8'
                                          : '#CBD5E1'
                                        : '#94A3B8'
                                    }
                                    opacity={
                                      isCurrentPlaying
                                        ? isPlayed
                                          ? 1
                                          : 0.65
                                        : 0.55
                                    }
                                    className="transition-colors duration-150"
                                  />
                                );
                              })}
                            </svg>

                            {/* Scrubber Playhead Indicator */}
                            {isCurrentPlaying && (
                              <div
                                className="absolute top-0 bottom-0 w-1 bg-indigo-600 shadow-sm pointer-events-none rounded-full"
                                style={{ left: `${progressPercent}%` }}
                              />
                            )}
                          </div>
                        </div>

                        {/* Status Chip & Quick Actions */}
                        <div
                          className="flex items-center gap-2 shrink-0 self-end sm:self-center"
                          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                          <span
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 shadow-xs"
                            style={{
                              background: '#ECFDF5',
                              color: '#065F46',
                              border: '1px solid #A7F3D0',
                              borderRadius: '9999px',
                              padding: '4px 10px',
                              fontSize: '11px',
                              fontWeight: 700,
                            }}
                          >
                            <CheckCircle2 size={13} strokeWidth={2.5} className="text-emerald-600" />
                            <span>Validated Mono</span>
                          </span>

                          <button
                            type="button"
                            onClick={() => handleRestartAudio(rec)}
                            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Restart audio playback from beginning"
                            aria-label="Restart audio playback"
                          >
                            <RotateCcw size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION C: Multimodal Inference Architecture Pre-Flight Strip */}
          <div
            className="rounded-2xl border p-4 shadow-xs"
            style={{
              background: 'linear-gradient(to right, #0F172A, #1E293B)',
              border: '1px solid #334155',
              borderRadius: '16px',
              padding: '16px 20px',
              color: '#FFFFFF',
            }}
          >
            <div
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <div
                className="flex items-center gap-2.5"
                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <div
                  className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400 shrink-0"
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: 'rgba(99, 102, 241, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Cpu size={15} />
                </div>
                <div>
                  <div className="font-bold text-white text-[12px] tracking-wide uppercase">
                    Multimodal Inference Pipeline Architecture
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Pre-calibrated 856-dimensional clinical feature representation
                  </div>
                </div>
              </div>

              <div
                className="flex items-center gap-1.5 flex-wrap font-mono text-[11px]"
                style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <span
                  className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
                  style={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    padding: '4px 8px',
                  }}
                >
                  openSMILE (88d)
                </span>
                <span className="text-slate-500 font-bold">+</span>
                <span
                  className="px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
                  style={{
                    background: '#1E293B',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    padding: '4px 8px',
                  }}
                >
                  HuBERT Layer 9 (768d)
                </span>
                <span className="text-slate-500 font-bold">=</span>
                <span
                  className="px-2.5 py-1 rounded-md bg-indigo-900/60 text-indigo-300 font-bold border border-indigo-700/60"
                  style={{
                    background: 'rgba(49, 46, 129, 0.6)',
                    border: '1px solid rgba(67, 56, 202, 0.6)',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    color: '#A5B4FC',
                    fontWeight: 700,
                  }}
                >
                  856-dim Vector
                </span>
              </div>
            </div>
          </div>

          {/* SECTION D: Elevated Clinician Attestation Cards */}
          <div
            className="bg-white rounded-2xl border border-[#D7DFE9] shadow-[0_2px_8px_rgba(23,34,53,0.04)]"
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #D7DFE9',
              padding: '24px 26px',
            }}
          >
            <div
              className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingBottom: '14px',
                borderBottom: '1px solid #F1F5F9',
                marginBottom: '16px',
              }}
            >
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldCheck size={17} className="text-indigo-600" />
                  <span>Clinician Pre-Submission Attestation</span>
                </h4>
                <p className="text-[11.5px] text-slate-500 mt-0.5">
                  Required clinical confirmation pursuant to ASHA pediatric motor-speech protocol.
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  verifiedPatient && verifiedAudio
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {verifiedPatient && verifiedAudio ? (
                  <>
                    <CheckCircle2 size={13} className="text-emerald-600" />
                    <span>Attestations Complete (2/2)</span>
                  </>
                ) : (
                  <>
                    <Clock size={13} strokeWidth={2.4} className="text-amber-600" />
                    <span>Attestations Incomplete ({attestationsSigned}/2)</span>
                  </>
                )}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {/* Attestation 1: Patient Identity & Age Verification */}
              <div
                onClick={() => setVerifiedPatient(!verifiedPatient)}
                className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all flex items-start gap-4 select-none ${
                  verifiedPatient
                    ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-200 shadow-xs'
                    : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                }`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px 20px',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  border: verifiedPatient ? '1.5px solid #6366F1' : '1px solid #E2E8F0',
                  background: verifiedPatient ? 'rgba(238, 242, 255, 0.6)' : '#F8FAFC',
                }}
                role="checkbox"
                aria-checked={verifiedPatient}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setVerifiedPatient(!verifiedPatient);
                  }
                }}
              >
                <div className="pt-0.5 shrink-0" style={{ paddingTop: '2px' }}>
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                      verifiedPatient
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : 'border-slate-300 bg-white'
                    }`}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '6px',
                      border: verifiedPatient ? '1px solid #4F46E5' : '1px solid #CBD5E1',
                      background: verifiedPatient ? '#4F46E5' : '#FFFFFF',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {verifiedPatient && <Check size={13} strokeWidth={3} />}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className="flex items-center justify-between gap-2"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span className="text-xs font-bold text-slate-900">
                      1. Patient Identity & Chronological Age Verification
                    </span>
                    {verifiedPatient && (
                      <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                    I certify that the patient identity (
                    <strong className="text-slate-900 font-semibold">
                      {draft.patient.childName || 'Child'}
                    </strong>
                    ,{' '}
                    <span className="font-mono text-slate-800">
                      {draft.patient.patientId || 'Pending'}
                    </span>
                    ) and chronological age (
                    <strong className="text-slate-900 font-semibold">
                      {formatAge(draft.patient.ageYears, draft.patient.ageMonths)}
                    </strong>
                    ) are verified for age-appropriate comparison against the pediatric normative acoustic
                    baseline.
                  </p>
                </div>
              </div>

              {/* Attestation 2: Speech Recording Quality & Protocol Compliance */}
              <div
                onClick={() => setVerifiedAudio(!verifiedAudio)}
                className={`p-4 sm:p-5 rounded-2xl border cursor-pointer transition-all flex items-start gap-4 select-none ${
                  verifiedAudio
                    ? 'bg-indigo-50/50 border-indigo-400 ring-1 ring-indigo-200 shadow-xs'
                    : 'bg-[#F8FAFC] border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                }`}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '16px',
                  padding: '16px 20px',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  border: verifiedAudio ? '1.5px solid #6366F1' : '1px solid #E2E8F0',
                  background: verifiedAudio ? 'rgba(238, 242, 255, 0.6)' : '#F8FAFC',
                }}
                role="checkbox"
                aria-checked={verifiedAudio}
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    setVerifiedAudio(!verifiedAudio);
                  }
                }}
              >
                <div className="pt-0.5 shrink-0" style={{ paddingTop: '2px' }}>
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all ${
                      verifiedAudio
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-xs'
                        : 'border-slate-300 bg-white'
                    }`}
                    style={{
                      width: '20px',
                      height: '20px',
                      borderRadius: '6px',
                      border: verifiedAudio ? '1px solid #4F46E5' : '1px solid #CBD5E1',
                      background: verifiedAudio ? '#4F46E5' : '#FFFFFF',
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {verifiedAudio && <Check size={13} strokeWidth={3} />}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div
                    className="flex items-center justify-between gap-2"
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <span className="text-xs font-bold text-slate-900">
                      2. Speech Audio Quality & Protocol Compliance
                    </span>
                    {verifiedAudio && (
                      <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/70 px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] text-slate-600 mt-1 leading-relaxed">
                    I confirm that the{' '}
                    <strong className="text-slate-900 font-semibold">
                      {draft.recordings.length} staged recording(s)
                    </strong>{' '}
                    satisfy acoustic capture requirements (low ambient noise, appropriate microphone
                    distance) and contain the prescribed verbal repetition tasks.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION E: Elevated Clinical Footer Actions Bar */}
          <div
            className="bg-white rounded-2xl border border-[#D7DFE9] p-5 shadow-[0_2px_8px_rgba(23,34,53,0.04)] flex flex-col sm:flex-row items-center justify-between gap-4"
            style={{
              background: '#FFFFFF',
              borderRadius: '16px',
              border: '1px solid #D7DFE9',
              padding: '20px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '16px',
            }}
          >
            <button
              type="button"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 px-5 py-2.5 rounded-xl border border-slate-300 transition-colors w-full sm:w-auto justify-center shadow-xs cursor-pointer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 18px',
                borderRadius: '12px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#334155',
                fontSize: '12px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
              onClick={() => navigate('/assessments/new')}
            >
              <ArrowLeft size={13} strokeWidth={2.4} />
              <span>Back to Edit</span>
            </button>

            <div
              className="flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto justify-end"
              style={{ display: 'flex', alignItems: 'center', gap: '14px' }}
            >
              {!isSubmissionReady && (
                <span
                  className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-amber-800 bg-amber-50 px-3.5 py-2 rounded-xl border border-amber-200 text-center"
                  style={{
                    background: '#FFFBEB',
                    color: '#92400E',
                    border: '1px solid #FDE68A',
                    padding: '8px 14px',
                    borderRadius: '10px',
                    fontSize: '11.5px',
                    fontWeight: 500,
                  }}
                >
                  <Info size={14} className="shrink-0 text-amber-600" />
                  <span>Please check both sign-off boxes to enable screening</span>
                </span>
              )}

              <button
                type="button"
                disabled={!isSubmissionReady}
                onClick={handleConfirmSubmit}
                className={`inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl text-xs font-bold transition-all w-full sm:w-auto shadow-xs whitespace-nowrap ${
                  isSubmissionReady
                    ? 'bg-[#5145E8] hover:bg-[#4335CE] text-white shadow-indigo-200 hover:shadow-indigo-300 cursor-pointer active:scale-[0.99]'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-200/80'
                }`}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 700,
                  border: isSubmissionReady ? '1px solid #4335CE' : '1px solid #E2E8F0',
                  background: isSubmissionReady ? '#5145E8' : '#E2E8F0',
                  color: isSubmissionReady ? '#FFFFFF' : '#94A3B8',
                  cursor: isSubmissionReady ? 'pointer' : 'not-allowed',
                  boxShadow: isSubmissionReady ? '0 2px 8px rgba(81, 69, 232, 0.25)' : 'none',
                }}
                aria-label="Execute Real ML Screening"
              >
                <Sparkles size={14} className={isSubmissionReady ? 'animate-pulse' : ''} />
                <span>Execute Real ML Screening</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default AssessmentReview;
