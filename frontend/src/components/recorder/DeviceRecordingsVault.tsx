import React, { useState, useRef } from 'react';
import {
  FileAudio,
  Play,
  Pause,
  Download,
  Trash2,
  Edit2,
  Paperclip,
  MoreVertical,
  Check,
  X,
  Search,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { deviceApi, type DeviceRecordingItem } from '../../services/deviceApi';
import AttachToAssessmentModal from './AttachToAssessmentModal';

interface DeviceRecordingsVaultProps {
  recordings: DeviceRecordingItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const DeviceRecordingsVault: React.FC<DeviceRecordingsVaultProps> = ({
  recordings,
  onRefresh,
  onToast,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenuFile, setActiveMenuFile] = useState<string | null>(null);
  const [editingFile, setEditingFile] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState<string>('');
  const [deleteModalFile, setDeleteModalFile] = useState<string | null>(null);
  const [attachModalFile, setAttachModalFile] = useState<string | null>(null);

  // Audio Playback State
  const [playingFile, setPlayingFile] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayToggle = (filename: string) => {
    if (playingFile === filename) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setPlayingFile(null);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const streamUrl = deviceApi.getDownloadUrl(filename);
      const audio = new Audio(streamUrl);
      audioRef.current = audio;

      audio.onended = () => {
        setPlayingFile(null);
      };
      audio.onerror = () => {
        onToast('Failed to play audio stream from device');
        setPlayingFile(null);
      };

      audio.play().catch(() => {
        setPlayingFile(null);
      });
      setPlayingFile(filename);
    }
  };

  const handleStartRename = (item: DeviceRecordingItem) => {
    setActiveMenuFile(null);
    setEditingFile(item.name);
    setRenameValue(item.name);
  };

  const handleSaveRename = async (oldName: string) => {
    if (!renameValue.trim() || renameValue === oldName) {
      setEditingFile(null);
      return;
    }

    try {
      const res = await deviceApi.renameRecording(oldName, renameValue.trim());
      if (res.ok) {
        onToast(`Renamed ${oldName} to ${res.new_name || renameValue}`);
        await onRefresh();
      } else {
        onToast(`Rename failed: ${res.error}`);
      }
    } catch (err: any) {
      onToast(`Error renaming: ${err.message}`);
    } finally {
      setEditingFile(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModalFile) return;
    const target = deleteModalFile;
    setDeleteModalFile(null);

    if (playingFile === target && audioRef.current) {
      audioRef.current.pause();
      setPlayingFile(null);
    }

    try {
      const res = await deviceApi.deleteRecording(target);
      if (res.ok) {
        onToast(`Deleted ${target} from hardware LittleFS.`);
        await onRefresh();
      } else {
        onToast(`Delete failed: ${res.error}`);
      }
    } catch (err: any) {
      onToast(`Error deleting file: ${err.message}`);
    }
  };

  const filtered = recordings.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatKB = (bytes: number) => {
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const ms = Math.floor((sec % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms}`;
  };

  return (
    <div className="recordings-vault-card" aria-label="Acoustic Asset Vault">
      {/* Vault Header & Filter Toolbar */}
      <div className="vault-header-row">
        <div>
          <h3 className="vault-title">Saved Hardware Recordings</h3>
          <p className="vault-subtitle">
            Linear 16kHz PCM audio assets archived in ESP32 flash memory.
          </p>
        </div>

        <div className="vault-toolbar">
          <div className="vault-search-box">
            <Search size={13} className="search-icon" />
            <input
              type="text"
              placeholder="Search recordings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="vault-search-input"
            />
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="btn-sync-board"
            title="Refresh recording list from board"
          >
            <RefreshCw size={13} />
            <span>Sync Board</span>
          </button>
        </div>
      </div>

      {/* Table Layout */}
      {filtered.length === 0 ? (
        <div className="vault-empty-state">
          <FileAudio size={32} className="text-slate-300 mb-2" />
          <h4 className="empty-title">No recordings found</h4>
          <p className="empty-text">
            {searchQuery ? 'No recordings matched your search.' : 'Use the controller above or the physical device to record child speech.'}
          </p>
        </div>
      ) : (
        <div className="vault-table-wrapper">
          <table className="vault-table">
            <thead>
              <tr>
                <th className="th-file">AUDIO ASSET</th>
                <th className="th-spec">SPECIFICATION</th>
                <th className="th-dur">DURATION & SIZE</th>
                <th className="th-playback">PREVIEW</th>
                <th className="th-actions text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.name} className="vault-row">
                  {/* File Name / Inline Edit */}
                  <td className="td-file">
                    <div className="file-info-cell">
                      <span className="file-type-icon">
                        <FileAudio size={16} className="text-indigo-600" />
                      </span>
                      {editingFile === item.name ? (
                        <div className="inline-rename-box">
                          <input
                            type="text"
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveRename(item.name);
                              if (e.key === 'Escape') setEditingFile(null);
                            }}
                            autoFocus
                            className="rename-input"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveRename(item.name)}
                            className="btn-rename-save"
                            title="Save name"
                          >
                            <Check size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingFile(null)}
                            className="btn-rename-cancel"
                            title="Cancel"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ) : (
                        <div className="file-title-wrap">
                          <span className="file-primary-name" title={item.name}>
                            {item.name}
                          </span>
                          <span className="file-meta-sub">LittleFS flash partition</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* Specification */}
                  <td className="td-spec">
                    <span className="spec-badge">16,000 Hz · 16b PCM</span>
                  </td>

                  {/* Duration & Size */}
                  <td className="td-dur">
                    <div className="dur-size-cell">
                      <span className="duration-text">{formatDuration(item.duration_sec)}</span>
                      <span className="size-text">{formatKB(item.size)}</span>
                    </div>
                  </td>

                  {/* Inline Audio Player */}
                  <td className="td-playback">
                    <button
                      type="button"
                      onClick={() => handlePlayToggle(item.name)}
                      className={`btn-playback-toggle ${playingFile === item.name ? 'playing' : ''}`}
                      title={playingFile === item.name ? 'Pause preview' : 'Play audio from device'}
                    >
                      {playingFile === item.name ? (
                        <Pause size={12} fill="currentColor" />
                      ) : (
                        <Play size={12} fill="currentColor" className="ml-0.5" />
                      )}
                      <span>{playingFile === item.name ? 'Playing' : 'Listen'}</span>
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="td-actions text-right">
                    <div className="action-buttons-group">
                      {/* Primary CTA: Attach to Assessment */}
                      <button
                        type="button"
                        onClick={() => setAttachModalFile(item.name)}
                        className="btn-attach-primary"
                        title="Attach this audio to a child assessment"
                      >
                        <Paperclip size={13} />
                        <span>Attach</span>
                      </button>

                      {/* 3-Dot Overflow Menu */}
                      <div className="overflow-menu-container">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenuFile(activeMenuFile === item.name ? null : item.name)
                          }
                          className="btn-overflow-trigger"
                          aria-label="More file actions"
                        >
                          <MoreVertical size={14} />
                        </button>

                        {activeMenuFile === item.name && (
                          <div className="vault-dropdown-menu">
                            <button
                              type="button"
                              className="vault-menu-item"
                              onClick={() => handleStartRename(item)}
                            >
                              <Edit2 size={13} />
                              <span>Rename File</span>
                            </button>

                            <a
                              href={deviceApi.getDownloadUrl(item.name)}
                              download={item.name}
                              className="vault-menu-item"
                              onClick={() => setActiveMenuFile(null)}
                            >
                              <Download size={13} />
                              <span>Download WAV</span>
                            </a>

                            <div className="menu-divider" />

                            <button
                              type="button"
                              className="vault-menu-item text-danger"
                              onClick={() => {
                                setActiveMenuFile(null);
                                setDeleteModalFile(item.name);
                              }}
                            >
                              <Trash2 size={13} />
                              <span>Delete Recording</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalFile && (
        <div className="modal-backdrop" onClick={() => setDeleteModalFile(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <div className="flex items-center gap-2">
                <span className="modal-icon-badge danger">
                  <AlertTriangle size={15} className="text-rose-600" />
                </span>
                <h3 className="modal-title">Delete Recording from ESP32?</h3>
              </div>
            </div>
            <p className="modal-body-text">
              Are you sure you want to delete <strong>{deleteModalFile}</strong> from internal LittleFS flash? This action cannot be undone.
            </p>
            <div className="modal-footer-btns">
              <button
                type="button"
                className="btn-modal-secondary"
                onClick={() => setDeleteModalFile(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-modal-danger"
                onClick={handleConfirmDelete}
              >
                Delete from Device
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attach to Assessment Modal */}
      {attachModalFile && (
        <AttachToAssessmentModal
          filename={attachModalFile}
          onClose={() => setAttachModalFile(null)}
          onSuccess={(asId) => {
            onToast(`Successfully attached ${attachModalFile} to assessment ${asId}.`);
            onRefresh();
          }}
        />
      )}
    </div>
  );
};

export default DeviceRecordingsVault;
