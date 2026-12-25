import React, { useState, useEffect } from 'react';
import { Mic, Square, Loader2, Radio } from 'lucide-react';
import { deviceApi, type DeviceStatusResponse } from '../../services/deviceApi';

interface RecordingConsoleDeckProps {
  status: DeviceStatusResponse | null;
  onRefreshNeeded: () => Promise<void>;
}

export const RecordingConsoleDeck: React.FC<RecordingConsoleDeckProps> = ({
  status,
  onRefreshNeeded,
}) => {
  const isConnected = status?.connected ?? false;
  const isRecording = status?.recording ?? false;

  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(30);

  // Live countdown timer sync while recording
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (isRecording) {
      setSecondsRemaining(30);
      timer = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            // Reached max time limit
            onRefreshNeeded();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setSecondsRemaining(30);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording, onRefreshNeeded]);

  const handleStartRecording = async () => {
    if (!isConnected || isRecording || actionLoading) return;
    setErrorMessage(null);
    setActionLoading(true);
    try {
      const res = await deviceApi.startRecording();
      if (res.ok) {
        await onRefreshNeeded();
      } else {
        setErrorMessage(res.error || 'Failed to start recording');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error triggering hardware recording');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStopRecording = async () => {
    if (!isConnected || !isRecording || actionLoading) return;
    setErrorMessage(null);
    setActionLoading(true);
    try {
      const res = await deviceApi.stopRecording();
      if (res.ok) {
        await onRefreshNeeded();
      } else {
        setErrorMessage(res.error || 'Failed to stop recording');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error stopping recording');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="recording-deck-card" aria-label="Acoustic Take Controller">
      <div className="deck-main-layout">
        {/* Left Action Controls */}
        <div className="deck-controls-column">
          <div className="deck-header-row">
            <span className="deck-tag">
              <Radio size={12} className={isRecording ? 'text-rose-500 animate-pulse' : 'text-slate-400'} />
              Remote Hardware Trigger
            </span>
            <span className="deck-spec">16,000 Hz · 16-bit Mono</span>
          </div>

          <div className="deck-buttons-row">
            {!isRecording ? (
              <button
                type="button"
                onClick={handleStartRecording}
                disabled={!isConnected || actionLoading}
                className="btn-start-record"
                aria-label="Start hardware recording on ESP32"
              >
                {actionLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Mic size={15} strokeWidth={2.2} />
                )}
                <span>Start Recording</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopRecording}
                disabled={actionLoading}
                className="btn-stop-record"
                aria-label="Stop recording and save WAV file"
              >
                {actionLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Square size={14} fill="currentColor" />
                )}
                <span>Stop & Save Take</span>
              </button>
            )}

            <div className="deck-timer-pill">
              <span className="timer-label">Time Remaining</span>
              <span className="timer-clock">
                00:{secondsRemaining.toString().padStart(2, '0')}
              </span>
            </div>
          </div>

          {errorMessage && (
            <p className="deck-error-text" role="alert">
              {errorMessage}
            </p>
          )}
        </div>

        {/* Right Animated Monitor / Visualizer */}
        <div className="deck-visualizer-column">
          <div className={`waveform-stage ${isRecording ? 'active-capturing' : 'idle'}`}>
            <div className="soundwave-bars">
              {Array.from({ length: 28 }).map((_, i) => (
                <span
                  key={i}
                  className="wave-strip"
                  style={{
                    animationDelay: `${(i % 7) * 0.12}s`,
                    height: isRecording ? `${Math.max(15, (Math.sin(i * 0.5) + 1.2) * 22)}px` : '8px',
                  }}
                />
              ))}
            </div>
            <span className="visualizer-status">
              {!isConnected
                ? 'Device offline — connect to ESP32 unit to record'
                : isRecording
                ? 'Transducer active: Speak now into INMP441 microphone'
                : 'Hardware ready for speech intake'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordingConsoleDeck;
