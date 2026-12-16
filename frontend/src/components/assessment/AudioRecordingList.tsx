import React, { useState, useRef, useEffect } from 'react';
import { Plus } from 'lucide-react';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';
import AudioRecordingItem from './AudioRecordingItem';
import { processAudioFile } from '../../hooks/useAudioMetadata';

interface AudioRecordingListProps {
  recordings: AudioRecording[];
  onAddRecordings: (newRecordings: AudioRecording[]) => void;
  onRemoveRecording: (id: string) => void;
  onReplaceRecording: (id: string, newRecording: AudioRecording) => void;
}

export const AudioRecordingList: React.FC<AudioRecordingListProps> = ({
  recordings,
  onAddRecordings,
  onRemoveRecording,
  onReplaceRecording,
}) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement>(null);

  // Initialize or clean up audio element
  useEffect(() => {
    const audio = new Audio();
    audioPlayerRef.current = audio;

    const handleEnded = () => {
      setPlayingId(null);
    };

    const handleError = () => {
      setPlayingId(null);
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.pause();
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioPlayerRef.current = null;
    };
  }, []);

  const handlePlay = (id: string) => {
    const recording = recordings.find((r) => r.id === id);
    if (!recording || !recording.previewUrl || !audioPlayerRef.current) return;

    const audio = audioPlayerRef.current;
    if (playingId === id) {
      audio.play().catch(() => setPlayingId(null));
      return;
    }

    audio.pause();
    audio.src = recording.previewUrl;
    audio.currentTime = 0;
    audio
      .play()
      .then(() => {
        setPlayingId(id);
      })
      .catch((err) => {
        console.warn('Playback error or blocked by autoplay policy:', err);
        setPlayingId(null);
      });
  };

  const handlePause = () => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
    }
    setPlayingId(null);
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
    <div className="audio-recordings-section">
      <div className="audio-recordings-header">
        <h3 className="recordings-title">
          Audio Recordings ({recordings.length})
        </h3>

        <button
          type="button"
          className="add-more-button"
          onClick={handleAddMoreClick}
          aria-label="Add more audio recordings"
        >
          <Plus size={14} strokeWidth={2.4} />
          <span>Add More</span>
        </button>

        <input
          ref={addMoreInputRef}
          type="file"
          accept=".wav,.mp3,.m4a,.flac,audio/wav,audio/mpeg,audio/mp4,audio/flac"
          multiple
          style={{ display: 'none' }}
          onChange={handleAddMoreFiles}
          aria-hidden="true"
        />
      </div>

      {recordings.length === 0 ? (
        <div className="empty-recordings-placeholder">
          <p className="text-xs text-slate-500">
            No speech recordings added yet. Upload or browse files above.
          </p>
        </div>
      ) : (
        <div className="audio-recordings-items-list" role="list">
          {recordings.map((recording) => (
            <AudioRecordingItem
              key={recording.id}
              recording={recording}
              isPlaying={playingId === recording.id}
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

export default AudioRecordingList;
