import React, { useRef, useState } from 'react';
import { UploadCloud, FileAudio } from 'lucide-react';
import { processAudioFile } from '../../hooks/useAudioMetadata';
import type { AudioRecording } from '../../features/assessments/assessmentTypes';

interface AudioUploadDropzoneProps {
  onAddRecordings: (newRecordings: AudioRecording[]) => void;
  existingRecordings?: AudioRecording[];
  isProcessing?: boolean;
}

export const AudioUploadDropzone: React.FC<AudioUploadDropzoneProps> = ({
  onAddRecordings,
  existingRecordings = [],
  isProcessing = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setDuplicateWarning(null);
    const filesArray = Array.from(fileList);
    const processedList: AudioRecording[] = [];
    const duplicates: string[] = [];

    for (const file of filesArray) {
      // Duplicate detection by filename and size
      const isDuplicate = existingRecordings.some(
        (r) => r.fileName === file.name && r.fileSize === file.size
      );

      if (isDuplicate) {
        duplicates.push(file.name);
        continue;
      }

      const rec = await processAudioFile(file);
      processedList.push(rec);
    }

    if (duplicates.length > 0) {
      setDuplicateWarning(
        `Skipped duplicate recording${duplicates.length > 1 ? 's' : ''}: ${duplicates.join(', ')}`
      );
      setTimeout(() => setDuplicateWarning(null), 5000);
    }

    if (processedList.length > 0) {
      onAddRecordings(processedList);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    if (e.dataTransfer?.files) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleClickBrowse = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="upload-dropzone-wrapper">
      <div
        className={`audio-dropzone ${isDragOver ? 'drag-active' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={handleClickBrowse}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClickBrowse();
          }
        }}
        aria-label="Upload speech recordings. Drag and drop files here or click to browse."
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".wav,.mp3,.m4a,.flac,audio/wav,audio/mpeg,audio/mp4,audio/flac"
          multiple
          className="hidden"
          style={{ display: 'none' }}
          onChange={(e) => handleFiles(e.target.files)}
          aria-hidden="true"
        />

        <div className="upload-icon-container">
          <UploadCloud className="upload-icon" size={20} strokeWidth={2} />
        </div>

        <div className="upload-instructions">
          <p className="upload-main-text">
            Drop speech recordings here,{' '}
            <span className="upload-browse-action">or browse files</span>
          </p>
          <p className="upload-sub-text">
            Supported formats: <strong>WAV · MP3 · M4A · FLAC</strong> (16kHz PCM recommended)
          </p>
        </div>

        {isProcessing && (
          <div className="upload-processing-indicator" aria-live="polite">
            Decoding audio metadata...
          </div>
        )}
      </div>

      {duplicateWarning && (
        <div className="duplicate-alert" role="alert">
          <FileAudio size={14} className="text-amber-600 shrink-0" />
          <span>{duplicateWarning}</span>
        </div>
      )}
    </div>
  );
};

export default AudioUploadDropzone;
