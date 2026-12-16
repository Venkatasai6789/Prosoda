import React, { useRef, useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface AudioPlayerProps {
  audioUrl: string;
  duration: number;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  selectedInterval?: [number, number] | null;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioUrl,
  duration,
  currentTime,
  onTimeUpdate,
  selectedInterval,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);

  // Sync audio source when audioUrl changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      audioRef.current.load();
    }
  }, [audioUrl]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handlePlaySelectedInterval = () => {
    const el = audioRef.current;
    if (!el || !selectedInterval) return;
    const [start, end] = selectedInterval;
    el.currentTime = start;
    el.play()
      .then(() => {
        setIsPlaying(true);
        // Auto-pause at end of interval
        const checkEnd = () => {
          if (el.currentTime >= end) {
            el.pause();
            setIsPlaying(false);
            el.removeEventListener('timeupdate', checkEnd);
          }
        };
        el.addEventListener('timeupdate', checkEnd);
      })
      .catch(() => setIsPlaying(false));
  };

  const handleAudioTimeUpdate = () => {
    if (audioRef.current) {
      onTimeUpdate(audioRef.current.currentTime);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      onTimeUpdate(time);
    }
  };

  const cycleSpeed = () => {
    const speeds = [0.5, 0.75, 1.0, 1.25, 1.5];
    const nextIdx = (speeds.indexOf(playbackRate) + 1) % speeds.length;
    const nextSpeed = speeds[nextIdx];
    setPlaybackRate(nextSpeed);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextSpeed;
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const newMute = !isMuted;
    setIsMuted(newMute);
    audioRef.current.muted = newMute;
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00.00';
    const m = Math.floor(secs / 60);
    const s = (secs % 60).toFixed(2);
    return `${m.toString().padStart(2, '0')}:${parseFloat(s) < 10 ? '0' : ''}${s}`;
  };

  const safeDuration = duration > 0 ? duration : 1;

  return (
    <div className="bg-white rounded-xl border border-[#E3E9F1] p-3.5 shadow-xs">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        onError={() => setIsPlaying(false)}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Play / Pause & Scrubber */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-[#5145E8] hover:bg-[#4335CE] text-white flex items-center justify-center transition shadow-2xs shrink-0"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} className="translate-x-0.5" />}
          </button>

          {/* Time Scrubber */}
          <div className="flex-1 flex flex-col justify-center min-w-0">
            <div className="relative flex items-center w-full">
              <input
                type="range"
                min={0}
                max={safeDuration}
                step={0.01}
                value={currentTime}
                onChange={handleSeek}
                className="w-full h-1.5 bg-[#EDF0F4] rounded-lg appearance-none cursor-pointer accent-[#5145E8]"
              />
            </div>

            <div className="flex justify-between items-center text-[10.5px] font-mono text-slate-500 mt-1">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(safeDuration)}</span>
            </div>
          </div>
        </div>

        {/* Player Controls & Interval Playback */}
        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center border-t sm:border-t-0 pt-2 sm:pt-0 border-[#EDF0F4]">
          {selectedInterval && (
            <button
              type="button"
              onClick={handlePlaySelectedInterval}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#EEF0FF] text-[#5145E8] hover:bg-[#E3E7FE] border border-[#D5DDE8] transition"
              title="Play only the zoomed/selected time interval"
            >
              <Play size={11} className="fill-[#5145E8]" />
              <span>Play Selection</span>
            </button>
          )}

          {/* Playback Speed Switcher */}
          <button
            type="button"
            onClick={cycleSpeed}
            className="px-2 py-1 rounded-md text-xs font-mono font-bold bg-[#F7F9FC] text-slate-700 hover:bg-slate-200 border border-[#E3E9F1] transition"
            title="Toggle playback speed"
          >
            {playbackRate}x
          </button>

          {/* Mute Button */}
          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
            aria-label={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AudioPlayer;
