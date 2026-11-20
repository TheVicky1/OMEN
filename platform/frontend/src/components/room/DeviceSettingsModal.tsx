import { useState, useEffect, useRef } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { X, Settings, Video, Mic, Volume2 } from 'lucide-react';
import { useAudioOutputSupport } from '../../hooks/useAudioOutputSupport.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';

interface DeviceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export function DeviceSettingsModal({ isOpen, onClose, triggerRef }: DeviceSettingsModalProps) {
  const room = useRoomContext();
  const isAudioOutputSupported = useAudioOutputSupport();
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  const [cameras, setCameras] = useState<MediaDeviceInfo[]>([]);
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([]);
  const [speakers, setSpeakers] = useState<MediaDeviceInfo[]>([]);

  const [activeCameraId, setActiveCameraId] = useState<string>('');
  const [activeMicrophoneId, setActiveMicrophoneId] = useState<string>('');
  const [activeSpeakerId, setActiveSpeakerId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    async function loadDevices() {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        setCameras(devices.filter((d) => d.kind === 'videoinput'));
        setMicrophones(devices.filter((d) => d.kind === 'audioinput'));
        setSpeakers(devices.filter((d) => d.kind === 'audiooutput'));
      } catch (err) {
        console.warn('[OMEN:Settings] Failed to enumerate devices:', err);
      }
    }

    loadDevices();

    // Listen to hardware additions and removals during call
    const handleDeviceChange = () => {
      loadDevices();
    };

    navigator.mediaDevices?.addEventListener('devicechange', handleDeviceChange);
    return () => {
      navigator.mediaDevices?.removeEventListener('devicechange', handleDeviceChange);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCameraChange = async (deviceId: string) => {
    const previous = activeCameraId;
    setActiveCameraId(deviceId);
    setErrorMessage(null);
    try {
      await room.switchActiveDevice('videoinput', deviceId);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch camera:', err);
      setActiveCameraId(previous);
      setErrorMessage('Failed to switch camera. Reverted to previous device.');
    }
  };

  const handleMicrophoneChange = async (deviceId: string) => {
    const previous = activeMicrophoneId;
    setActiveMicrophoneId(deviceId);
    setErrorMessage(null);
    try {
      await room.switchActiveDevice('audioinput', deviceId);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch microphone:', err);
      setActiveMicrophoneId(previous);
      setErrorMessage('Failed to switch microphone. Reverted to previous device.');
    }
  };

  const handleSpeakerChange = async (deviceId: string) => {
    const previous = activeSpeakerId;
    setActiveSpeakerId(deviceId);
    setErrorMessage(null);
    try {
      await room.switchActiveDevice('audiooutput', deviceId);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch speaker:', err);
      setActiveSpeakerId(previous);
      setErrorMessage('Failed to switch speaker. Reverted to previous device.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-settings-title"
        className="w-full max-w-md bg-[#0d0d12] border border-[#1f1f2e] rounded-2xl p-6 shadow-2xl space-y-5 animate-fadeIn focus-visible:outline-none"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#1f1f2e]">
          <div className="flex items-center space-x-2 text-white font-semibold text-sm">
            <Settings className="w-4 h-4 text-[#e50914]" />
            <span id="device-settings-title">Device Settings</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close device settings dialog"
            className="text-neutral-400 hover:text-white transition-colors cursor-pointer p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="bg-red-950/40 border border-red-800/50 rounded-xl px-3 py-2 text-xs text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="space-y-4">
          {/* Camera Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="camera-device-select" className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
              <Video className="w-3.5 h-3.5" />
              <span>Camera</span>
            </label>
            <select
              id="camera-device-select"
              aria-label="Select camera"
              value={activeCameraId}
              onChange={(e) => handleCameraChange(e.target.value)}
              className="w-full bg-[#14141e] border border-[#2a2a3e] rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
            >
              <option value="">Default / Selected Camera</option>
              {cameras.map((c, i) => (
                <option key={c.deviceId || i} value={c.deviceId}>
                  {c.label || `Camera ${i + 1}`}
                </option>
              ))}
            </select>
          </div>

          {/* Microphone Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="mic-device-select" className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
              <Mic className="w-3.5 h-3.5" />
              <span>Microphone</span>
            </label>
            <select
              id="mic-device-select"
              aria-label="Select microphone"
              value={activeMicrophoneId}
              onChange={(e) => handleMicrophoneChange(e.target.value)}
              className="w-full bg-[#14141e] border border-[#2a2a3e] rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
            >
              <option value="">Default / Selected Microphone</option>
              {microphones.map((m, i) => (
                <option key={m.deviceId || i} value={m.deviceId}>
                  {m.label || `Microphone ${i + 1}`}
                </option>
              ))}
            </select>
          </div>

          {/* Speaker Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="speaker-device-select" className="flex items-center space-x-2 text-xs font-mono text-neutral-400">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Speaker</span>
            </label>
            {isAudioOutputSupported ? (
              <select
                id="speaker-device-select"
                aria-label="Select speaker"
                value={activeSpeakerId}
                onChange={(e) => handleSpeakerChange(e.target.value)}
                className="w-full bg-[#14141e] border border-[#2a2a3e] rounded-xl px-3 py-2 text-xs text-white outline-none cursor-pointer"
              >
                <option value="">Default / Selected Speaker</option>
                {speakers.map((s, i) => (
                  <option key={s.deviceId || i} value={s.deviceId}>
                    {s.label || `Speaker ${i + 1}`}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-neutral-500 italic p-2 bg-[#14141e] rounded-xl border border-[#222233]">
                Speaker selection not supported by your browser (system default active)
              </p>
            )}
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

