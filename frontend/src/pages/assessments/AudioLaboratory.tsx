import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
} from 'lucide-react';
import {
  assessmentApi,
  type AudioAnalysisResponse,
  type AssessmentDetailResponse,
} from '../../services/assessmentApi';

import LaboratoryHeader from '../../components/laboratory/LaboratoryHeader';
import RecordingSelector from '../../components/laboratory/RecordingSelector';
import AudioPlayer from '../../components/laboratory/AudioPlayer';
import SynchronizedAudioLaboratoryChart from '../../components/laboratory/SynchronizedAudioLaboratoryChart';
import UtteranceInspectionPanel from '../../components/laboratory/UtteranceInspectionPanel';

export const AudioLaboratory: React.FC = () => {
  const { assessmentId } = useParams<{ assessmentId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState<AssessmentDetailResponse | null>(null);
  const [selectedRecordingId, setSelectedRecordingId] = useState<string>('');
  const [analysis, setAnalysis] = useState<AudioAnalysisResponse | null>(null);
  const [isLoadingAssessment, setIsLoadingAssessment] = useState(true);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Playback & Selection State
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedInterval, setSelectedInterval] = useState<[number, number] | null>(null);

  // 1. Fetch Assessment Dossier on Mount
  useEffect(() => {
    if (!assessmentId) return;
    let active = true;

    assessmentApi
      .getAssessment(assessmentId)
      .then((data) => {
        if (!active) return;
        setAssessment(data);
        setIsLoadingAssessment(false);

        // Pre-select recording from URL param or first valid recording
        const urlRecId = searchParams.get('recordingId');
        if (urlRecId && data.recordings?.some((r) => r.recording_id === urlRecId)) {
          setSelectedRecordingId(urlRecId);
        } else if (data.recordings && data.recordings.length > 0) {
          const firstValid =
            data.recordings.find((r) => r.validation_status === 'valid') ||
            data.recordings[0];
          setSelectedRecordingId(firstValid.recording_id);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load assessment dossier.');
        setIsLoadingAssessment(false);
      });

    return () => {
      active = false;
    };
  }, [assessmentId, searchParams]);

  // 2. Fetch Audio Analysis when selected recording changes
  useEffect(() => {
    if (!assessmentId || !selectedRecordingId) return;

    let isMounted = true;

    assessmentApi
      .getAudioAnalysis(assessmentId, selectedRecordingId)
      .then((data) => {
        if (isMounted) {
          setAnalysis(data);
          setIsLoadingAnalysis(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || 'Failed to retrieve acoustic signal analysis.');
          setIsLoadingAnalysis(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [assessmentId, selectedRecordingId]);

  const handleSelectRecording = (recId: string) => {
    setIsLoadingAnalysis(true);
    setSelectedInterval(null);
    setSelectedRecordingId(recId);
    setSearchParams({ recordingId: recId });
  };

  const handleTimeUpdate = (time: number) => {
    setCurrentTime(time);
  };

  const handleIntervalSelected = (interval: [number, number] | null) => {
    setSelectedInterval(interval);
  };

  const handleClearInterval = () => {
    setSelectedInterval(null);
  };

  if (isLoadingAssessment) {
    return (
      <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-12 flex flex-col items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-3 border-[#1E7AD8] border-t-transparent rounded-full animate-spin mb-3.5" />
        <span className="text-xs font-semibold text-slate-600 tracking-wide">
          Loading Audio Analysis Laboratory...
        </span>
      </main>
    );
  }

  if (error && !assessment) {
    return (
      <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="p-8 max-w-lg mx-auto text-center bg-white rounded-xl border border-[#E2EAF4] shadow-xs mt-6">
          <div className="w-10 h-10 rounded-full bg-[#FBF1F3] border border-[#FCA5A5] flex items-center justify-center mx-auto text-[#9E3342] mb-3">
            <AlertCircle size={20} />
          </div>
          <h3 className="text-base font-bold text-slate-900 mb-1.5">
            Laboratory Access Notice
          </h3>
          <p className="text-xs text-slate-600 mb-5 leading-relaxed">{error}</p>
          <button
            type="button"
            className="px-4 py-2 rounded-lg bg-[#1E7AD8] hover:bg-[#1665BA] text-white text-xs font-semibold transition"
            onClick={() => navigate('/assessments')}
          >
            Return to Archive
          </button>
        </div>
      </main>
    );
  }

  if (!assessment) return null;

  const currentRecording = assessment.recordings?.find(
    (r) => r.recording_id === selectedRecordingId
  );
  const audioStreamUrl = selectedRecordingId
    ? assessmentApi.getAudioStreamUrl(assessment.id, selectedRecordingId)
    : '';

  return (
    <main className="dashboard-page max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-4">
      {/* 1. Laboratory Header */}
      <LaboratoryHeader
        assessment={assessment}
        selectedRecordingFilename={currentRecording?.original_filename}
        downloadUrl={audioStreamUrl}
      />

      {/* 2. Recording Selector */}
      {assessment.recordings && assessment.recordings.length > 1 && (
        <RecordingSelector
          recordings={assessment.recordings}
          selectedRecordingId={selectedRecordingId}
          onSelectRecording={handleSelectRecording}
        />
      )}

      {/* 3. Audio Playback Control Bar */}
      {audioStreamUrl && (
        <AudioPlayer
          audioUrl={audioStreamUrl}
          duration={analysis?.duration || currentRecording?.duration || 0}
          currentTime={currentTime}
          onTimeUpdate={handleTimeUpdate}
          selectedInterval={selectedInterval}
        />
      )}

      {/* 4. Main Two-Column Analysis Workspace (~72% Chart, ~28% Inspection) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Visualization Column (Approx 72% / col-span-8 or 9) */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          {isLoadingAnalysis ? (
            <div className="bg-white rounded-xl border border-[#E2EAF4] p-16 text-center shadow-xs flex flex-col items-center justify-center min-h-[480px]">
              <div className="w-8 h-8 border-3 border-[#1E7AD8] border-t-transparent rounded-full animate-spin mb-3" />
              <span className="text-xs font-semibold text-slate-600">
                Computing Waveform, Log-Mel Spectrogram & Pitch Contour...
              </span>
            </div>
          ) : analysis ? (
            <SynchronizedAudioLaboratoryChart
              analysis={analysis}
              selectedInterval={selectedInterval}
              onIntervalSelected={handleIntervalSelected}
              currentTime={currentTime}
            />
          ) : (
            <div className="bg-white rounded-xl border border-[#E2EAF4] p-12 text-center text-xs text-slate-500 shadow-xs">
              No audio analysis data available for this recording.
            </div>
          )}
        </div>

        {/* Right Utterance & Acoustic Feature Inspection Column (Approx 28%) */}
        <div className="lg:col-span-4 xl:col-span-3">
          {analysis ? (
            <UtteranceInspectionPanel
              analysis={analysis}
              selectedInterval={selectedInterval}
              onClearInterval={handleClearInterval}
            />
          ) : (
            <div className="bg-white rounded-xl border border-[#E2EAF4] p-6 text-center text-xs text-slate-400">
              Select a valid recording to inspect acoustic features.
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AudioLaboratory;
