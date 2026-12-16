import React from 'react';

export const AudioFormatChips: React.FC = () => {
  const formats = ['WAV', 'MP3', 'M4A', 'FLAC'];

  return (
    <div className="audio-format-chips" aria-label="Supported audio formats">
      {formats.map((fmt) => (
        <span key={fmt} className="format-chip">
          {fmt}
        </span>
      ))}
    </div>
  );
};

export default AudioFormatChips;
