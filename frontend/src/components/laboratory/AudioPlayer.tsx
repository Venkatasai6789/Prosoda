import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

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
    if (audioRef.current) onTimeUpdate(audioRef.current.currentTime);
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
    const nextSpeed = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(nextSpeed);
    if (audioRef.current) audioRef.current.playbackRate = nextSpeed;
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current.muted = next;
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00.0';
    const m = Math.floor(secs / 60);
    const s = (secs % 60).toFixed(1);
    return `${m.toString().padStart(2, '0')}:${parseFloat(s) < 10 ? '0' : ''}${s}`;
  };

  const safeDuration = duration > 0 ? duration : 1;
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));
  const selLeft = selectedInterval ? (selectedInterval[0] / safeDuration) * 100 : 0;
  const selWidth = selectedInterval
    ? ((selectedInterval[1] - selectedInterval[0]) / safeDuration) * 100
    : 0;

  return (
    <div className="ingot-card px-4 py-3">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onTimeUpdate={handleAudioTimeUpdate}
        onEnded={() => setIsPlaying(false)}
        onError={() => setIsPlaying(false)}
      />

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-3.5">
        {/* Prosoda Logo Blue Gradient Play Control */}
        <button
          type="button"
          onClick={togglePlay}
          className="w-10 h-10 rounded-full text-white flex items-center justify-center shrink-0 cursor-pointer transition hover:scale-[1.03] shadow-[0_3px_12px_rgba(30,122,216,0.28)]"
          style={{ background: 'linear-gradient(135deg, #1E7AD8 0%, #4DB3FA 100%)' }}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause size={15} /> : <Play size={15} className="translate-x-[1px] fill-white" />}
        </button>

        {/* Timecode Start */}
        <span className="font-mono text-[11.5px] font-semibold text-[#1E293B] tabular-nums shrink-0">
          {formatTime(currentTime)}
        </span>

        {/* Sleek Custom Track Scrubber */}
        <div className="relative flex-1 h-7 flex items-center min-w-[120px]">
          <div className="relative w-full h-[7px] rounded-full bg-[#EAF1F8] overflow-hidden">
            {selectedInterval && (
              <div
                className="absolute top-0 bottom-0 bg-[#B4E0FE]/70"
                style={{ left: `${selLeft}%`, width: `${selWidth}%` }}
              />
            )}
            <div
              className="absolute top-0 bottom-0 left-0 rounded-full"
              style={{
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #1E7AD8 0%, #4DB3FA 100%)',
              }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={safeDuration}
            step={0.01}
            value={currentTime}
            onChange={handleSeek}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            aria-label="Audio playback timeline"
          />
        </div>

        {/* Timecode End */}
        <span className="font-mono text-[11.5px] text-[#8B9BB2] tabular-nums shrink-0">
          {formatTime(safeDuration)}
        </span>

        {/* Compact Controls */}
        <div className="flex items-center gap-1.5 shrink-0 pl-2 border-l border-[#ECF2F8]">
          {selectedInterval && (
            <button
              type="button"
              onClick={handlePlaySelectedInterval}
              className="inline-flex items-center gap-1 px-2.5 h-[30px] rounded-[8px] text-[11px] font-semibold bg-[#EDF6FE] text-[#1E7AD8] hover:bg-[#DCEFFE] border border-[#C6E2FC] transition cursor-pointer"
            >
              <Play size={10} className="fill-[#1E7AD8]" />
              <span>Play</span>
            </button>
          )}

          <button
            type="button"
            onClick={cycleSpeed}
            className="px-2 h-[30px] rounded-[8px] text-[11px] font-mono font-bold bg-[#F4F9FE] text-[#334155] hover:bg-[#E5F2FE] border border-[#E2ECF6] transition cursor-pointer tabular-nums"
            title="Playback speed"
          >
            {playbackRate}x
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="w-[30px] h-[30px] flex items-center justify-center rounded-[8px] text-[#64748B] hover:text-[#1E7AD8] hover:bg-[#F4F9FE] transition cursor-pointer"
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
