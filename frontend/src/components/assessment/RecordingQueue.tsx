import React, { useState, useRef, useEffect } from 'react';
import { Mic, Plus } from 'lucide-react';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';
import RecordingQueueItem from './RecordingQueueItem';
import { processAudioFile } from '../../hooks/useAudioMetadata';

interface RecordingQueueProps {
  recordings: AudioRecording[];
  onAddRecordings: (newRecordings: AudioRecording[]) => void;
  onRemoveRecording: (id: string) => void;
  onReplaceRecording: (id: string, newRecording: AudioRecording) => void;
}

export const RecordingQueue: React.FC<RecordingQueueProps> = ({
  recordings,
  onAddRecordings,
  onRemoveRecording,
  onReplaceRecording,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playbackProgress, setPlaybackProgress] = useState(0);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement>(null);
  const progressAnimRef = useRef<number | null>(null);

  // Initialize or clean up audio element
  useEffect(() => {
    const audio = new Audio();
    audioPlayerRef.current = audio;

    const handleEnded = () => {
      setPlayingId(null);
      setPlaybackProgress(0);
      if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);
    };

    const handleError = () => {
      setPlayingId(null);
      setPlaybackProgress(0);
      if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);
      audioPlayerRef.current = null;
    };
  }, []);

  // Update progress animation
  const updateProgress = () => {
    if (audioPlayerRef.current && audioPlayerRef.current.duration) {
      const prog = audioPlayerRef.current.currentTime / audioPlayerRef.current.duration;
      setPlaybackProgress(prog);
      if (!audioPlayerRef.current.paused) {
        progressAnimRef.current = requestAnimationFrame(updateProgress);
      }
    }
  };

  const handlePlay = (id: string) => {
    const recording = recordings.find((r) => r.id === id);
    if (!recording || !recording.previewUrl || !audioPlayerRef.current) return;

    const audio = audioPlayerRef.current;
    if (playingId === id) {
      audio.play().catch(() => setPlayingId(null));
      progressAnimRef.current = requestAnimationFrame(updateProgress);
      return;
    }

    audio.pause();
    audio.src = recording.previewUrl;
    audio.currentTime = 0;
    audio
      .play()
      .then(() => {
        setPlayingId(id);
        progressAnimRef.current = requestAnimationFrame(updateProgress);
      })
      .catch((err) => {
        console.warn('Playback error or policy restriction:', err);
        setPlayingId(null);
      });
  };

  const handlePause = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setPlayingId(null);
    if (progressAnimRef.current) cancelAnimationFrame(progressAnimRef.current);
  };

  const handleAddMoreClick = () => {
    addMoreInputRef.current?.click();
  };

  const handleAddMoreFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const processedList: AudioRecording[] = [];
    for (const file of Array.from(files)) {
      const rec = await processAudioFile(file);
      processedList.push(rec);
    }

    onAddRecordings(processedList);

    if (addMoreInputRef.current) {
      addMoreInputRef.current.value = '';
    }
  };

  return (
    <div className="recording-queue-section">
      <div className="recording-queue-header">
        <div className="flex items-center gap-2">
          <span className="queue-title">Recording Queue</span>
          <span className="queue-counter-badge">
            {recordings.length} {recordings.length === 1 ? 'file' : 'files'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddMoreClick}
          className="add-recording-btn"
          aria-label="Add more audio recordings"
        >
          <Plus size={13} strokeWidth={2.4} />
          <span>Add recordings</span>
        </button>

        <input
          ref={addMoreInputRef}
          type="file"
          accept=".wav,.mp3,.m4a,.flac"
          multiple
          style={{ display: 'none' }}
          onChange={handleAddMoreFiles}
          aria-hidden="true"
        />
      </div>

      {recordings.length === 0 ? (
        <div className="recording-empty-state">
          <div className="empty-state-icon">
            <Mic size={22} strokeWidth={1.8} />
          </div>
          <h4 className="empty-state-title">No recordings added yet</h4>
          <p className="empty-state-text">
            Upload one or more speech recordings to prepare this assessment session.
          </p>
          <button
            type="button"
            onClick={handleAddMoreClick}
            className="empty-browse-btn"
          >
            Browse recordings
          </button>
        </div>
      ) : (
        <div className="recording-queue-list" role="list">
          {recordings.map((recording) => (
            <RecordingQueueItem
              key={recording.id}
              recording={recording}
              isPlaying={playingId === recording.id}
              playbackProgress={playingId === recording.id ? playbackProgress : 0}
              onPlay={handlePlay}
              onPause={handlePause}
              onRemove={(id) => {
                if (playingId === id && audioPlayerRef.current) {
                  audioPlayerRef.current.pause();
                  setPlayingId(null);
                }
                onRemoveRecording(id);
              }}
              onReplace={onReplaceRecording}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecordingQueue;
