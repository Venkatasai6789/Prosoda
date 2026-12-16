import type { AudioRecording, AudioValidationStatus } from '../features/assessments/assessmentTypes';

const SUPPORTED_EXTENSIONS = ['wav', 'mp3', 'm4a', 'flac'];
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024; // 100MB configurable limit

export async function processAudioFile(file: File): Promise<AudioRecording> {
  const extension = file.name.split('.').pop()?.toLowerCase() || '';
  const id = `rec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  let status: AudioValidationStatus = 'validating';
  let errorMessage: string | undefined;

  // 1. Extension & MIME check
  if (!SUPPORTED_EXTENSIONS.includes(extension)) {
    status = 'invalid';
    errorMessage = `Unsupported format (.${extension}). Only WAV, MP3, M4A, FLAC allowed.`;
    return {
      id,
      file,
      fileName: file.name,
      duration: null,
      fileSize: file.size,
      mimeType: file.type || 'unknown',
      status,
      errorMessage,
    };
  }

  // 2. Zero-byte check
  if (file.size === 0) {
    status = 'invalid';
    errorMessage = 'File is empty (0 bytes).';
    return {
      id,
      file,
      fileName: file.name,
      duration: null,
      fileSize: file.size,
      mimeType: file.type,
      status,
      errorMessage,
    };
  }

  // 3. File size limit check
  if (file.size > MAX_FILE_SIZE_BYTES) {
    status = 'invalid';
    errorMessage = `File exceeds maximum allowed size (${MAX_FILE_SIZE_BYTES / (1024 * 1024)}MB).`;
    return {
      id,
      file,
      fileName: file.name,
      duration: null,
      fileSize: file.size,
      mimeType: file.type,
      status,
      errorMessage,
    };
  }

  const previewUrl = URL.createObjectURL(file);
  let duration: number | null = null;
  let peaks: number[] = [];

  try {
    // 4. Try Audio decoding for metadata & waveform extraction
    const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const arrayBuffer = await file.arrayBuffer();
    
    try {
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      duration = audioBuffer.duration;

      // Extract 32 normalized peak bars for waveform rendering
      const channelData = audioBuffer.getChannelData(0);
      const blockSize = Math.floor(channelData.length / 32);
      peaks = [];

      for (let i = 0; i < 32; i++) {
        const start = i * blockSize;
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(channelData[start + j]);
        }
        const avg = sum / blockSize;
        peaks.push(Math.max(0.1, Math.min(1.0, avg * 3.5)));
      }

      await audioContext.close();
      status = 'valid';
    } catch {
      // Audio decoding fallback via HTMLAudioElement
      await audioContext.close();
      duration = await new Promise<number>((resolve, reject) => {
        const audio = new Audio(previewUrl);
        audio.onloadedmetadata = () => resolve(audio.duration);
        audio.onerror = () => reject(new Error('Corrupt or unreadable audio file'));
      });
      // Deterministic baseline envelope if full buffer decode fails
      peaks = Array.from({ length: 32 }, () => 0.25);
      status = 'valid';
    }
  } catch (err) {
    status = 'invalid';
    errorMessage = err instanceof Error ? err.message : 'Corrupt audio file could not be read';
  }

  return {
    id,
    file,
    fileName: file.name,
    duration,
    fileSize: file.size,
    mimeType: file.type,
    status,
    errorMessage,
    previewUrl,
    peaks,
  };
}
