import React, { useState } from 'react';
import { Radio } from 'lucide-react';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';
import AudioUploadDropzone from './AudioUploadDropzone';
import RecordingQueue from './RecordingQueue';
import RecordingSummary from './RecordingSummary';
import RecorderAttachModal from './RecorderAttachModal';

interface SpeechRecordingWorkspaceProps {
  recordings: AudioRecording[];
  onAddRecordings: (newRecordings: AudioRecording[]) => void;
  onRemoveRecording: (id: string) => void;
  onReplaceRecording: (id: string, newRecording: AudioRecording) => void;
}

export const SpeechRecordingWorkspace: React.FC<SpeechRecordingWorkspaceProps> = ({
  recordings,
  onAddRecordings,
  onRemoveRecording,
  onReplaceRecording,
}) => {
  const [showRecorderModal, setShowRecorderModal] = useState(false);

  return (
    <section className="form-sub-section h-full flex flex-col justify-between" aria-label="Speech Recordings Workspace">
      <div>
        {/* Section Header */}
        <div className="section-header-group">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Speech Recordings</h2>
            <span className="recording-count-pill">
              {recordings.length.toString().padStart(2, '0')} {recordings.length === 1 ? 'recording' : 'recordings'}
            </span>
          </div>
          <p className="section-subtitle">
            Upload recordings for acoustic feature extraction and screening analysis.
          </p>
        </div>

        {/* Compact Upload Dropzone */}
        <AudioUploadDropzone
          onAddRecordings={onAddRecordings}
          existingRecordings={recordings}
        />

        {/* Divider & Hardware Audio Intake CTA */}
        <div className="source-attachment-divider">
          <span>or import hardware take</span>
        </div>

        <button
          type="button"
          onClick={() => setShowRecorderModal(true)}
          className="btn-attach-from-recorder"
        >
          <Radio size={14} className="text-indigo-600" />
          <span>Attach from ESP32 Recorder Session</span>
        </button>

        {/* Recording Queue List */}
        <RecordingQueue
          recordings={recordings}
          onAddRecordings={onAddRecordings}
          onRemoveRecording={onRemoveRecording}
          onReplaceRecording={onReplaceRecording}
        />
      </div>

      {/* Audio Readiness Summary */}
      <div className="mt-4 pt-3 border-t border-[#EDF0F4]">
        <RecordingSummary recordings={recordings} />
      </div>

      {/* Hardware Attachment Modal */}
      {showRecorderModal && (
        <RecorderAttachModal
          onClose={() => setShowRecorderModal(false)}
          onAddRecordings={onAddRecordings}
          existingRecordings={recordings}
        />
      )}
    </section>
  );
};

export default SpeechRecordingWorkspace;
