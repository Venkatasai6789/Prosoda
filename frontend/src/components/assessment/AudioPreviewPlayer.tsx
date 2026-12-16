import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface AudioPreviewPlayerProps {
  src?: string;
  fileName?: string;
  duration?: number | null;
  className?: string;
}

export const AudioPreviewPlayer: React.FC<AudioPreviewPlayerProps> = ({
  src,
  fileName,
  duration,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
    };
  }, [src]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const restart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    setCurrentTime(0);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = (time % 60).toFixed(1);
    return `${mins.toString().padStart(2, '0')}:${parseFloat(secs) < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className={`audio-preview-player-widget ${className}`}>
      {src && <audio ref={audioRef} src={src} preload="metadata" />}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          className="p-1.5 rounded-full bg-indigo-50 text-[#5545E8] hover:bg-indigo-100"
          aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} className="translate-x-0.5" />}
        </button>

        <button
          type="button"
          onClick={restart}
          className="p-1.5 rounded-full text-slate-500 hover:text-slate-700"
          aria-label="Restart audio"
        >
          <RotateCcw size={12} />
        </button>

        <span className="text-[11px] font-mono text-slate-600">
          {formatTime(currentTime)} / {formatTime(duration || 0)}
        </span>

        {fileName && (
          <span className="text-xs font-medium text-slate-700 truncate max-w-[150px]">
            {fileName}
          </span>
        )}

        <button
          type="button"
          onClick={toggleMute}
          className="ml-auto p-1 text-slate-400 hover:text-slate-600"
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
        </button>
      </div>
    </div>
  );
};

export default AudioPreviewPlayer;
