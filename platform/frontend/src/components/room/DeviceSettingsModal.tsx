import { useState, useEffect, useRef } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { X, Settings, Video, Mic, Volume2, ChevronDown } from 'lucide-react';
import { useAudioOutputSupport } from '../../hooks/useAudioOutputSupport.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import type { HorrorIntensity } from '../../hooks/useHorrorPreferences.js';

interface DeviceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  horrorEnabled?: boolean;
  horrorIntensity?: HorrorIntensity;
  prefersReducedMotion?: boolean;
  onToggleHorrorEnabled?: (enabled: boolean) => void;
  onChangeHorrorIntensity?: (intensity: HorrorIntensity) => void;
}

export function DeviceSettingsModal({
  isOpen,
  onClose,
  triggerRef,
  horrorEnabled = true,
  horrorIntensity = 'full',
  prefersReducedMotion = false,
  onToggleHorrorEnabled,
  onChangeHorrorIntensity,
}: DeviceSettingsModalProps) {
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
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-settings-title"
        className="w-full max-w-md bg-[#0e0e14]/95 border border-white/[0.1] rounded-2xl p-6 shadow-[0_24px_60px_rgba(0,0,0,0.85)] space-y-5 animate-fadeIn focus-visible:outline-none"
      >
        <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5 text-white font-semibold text-sm">
            <div className="w-7 h-7 rounded-lg bg-[#e50914]/15 border border-[#e50914]/30 flex items-center justify-center">
              <Settings className="w-4 h-4 text-[#e50914]" />
            </div>
            <span id="device-settings-title">Device Settings</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close device settings dialog"
            className="text-neutral-400 hover:text-white hover:bg-white/[0.06] transition-all cursor-pointer p-1.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {errorMessage && (
          <div className="bg-red-950/40 border border-red-800/50 rounded-xl px-3.5 py-2.5 text-xs text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="space-y-4">
          {/* Camera Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="camera-device-select" className="flex items-center gap-2 text-xs font-medium text-neutral-300">
              <Video className="w-3.5 h-3.5 text-neutral-400" />
              <span>Camera</span>
            </label>
            <div className="relative">
              <select
                id="camera-device-select"
                aria-label="Select camera"
                value={activeCameraId}
                onChange={(e) => handleCameraChange(e.target.value)}
                className="w-full appearance-none bg-[#161622] border border-white/[0.08] hover:border-white/[0.18] focus:border-[#e50914]/60 rounded-xl pl-3.5 pr-9 py-2.5 text-xs text-white outline-none cursor-pointer transition-colors"
              >
                <option value="">Default / Selected Camera</option>
                {cameras.map((c, i) => (
                  <option key={c.deviceId || i} value={c.deviceId}>
                    {c.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Microphone Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="mic-device-select" className="flex items-center gap-2 text-xs font-medium text-neutral-300">
              <Mic className="w-3.5 h-3.5 text-neutral-400" />
              <span>Microphone</span>
            </label>
            <div className="relative">
              <select
                id="mic-device-select"
                aria-label="Select microphone"
                value={activeMicrophoneId}
                onChange={(e) => handleMicrophoneChange(e.target.value)}
                className="w-full appearance-none bg-[#161622] border border-white/[0.08] hover:border-white/[0.18] focus:border-[#e50914]/60 rounded-xl pl-3.5 pr-9 py-2.5 text-xs text-white outline-none cursor-pointer transition-colors"
              >
                <option value="">Default / Selected Microphone</option>
                {microphones.map((m, i) => (
                  <option key={m.deviceId || i} value={m.deviceId}>
                    {m.label || `Microphone ${i + 1}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Speaker Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="speaker-device-select" className="flex items-center gap-2 text-xs font-medium text-neutral-300">
              <Volume2 className="w-3.5 h-3.5 text-neutral-400" />
              <span>Speaker</span>
            </label>
            {isAudioOutputSupported ? (
              <div className="relative">
                <select
                  id="speaker-device-select"
                  aria-label="Select speaker"
                  value={activeSpeakerId}
                  onChange={(e) => handleSpeakerChange(e.target.value)}
                  className="w-full appearance-none bg-[#161622] border border-white/[0.08] hover:border-white/[0.18] focus:border-[#e50914]/60 rounded-xl pl-3.5 pr-9 py-2.5 text-xs text-white outline-none cursor-pointer transition-colors"
                >
                  <option value="">Default / Selected Speaker</option>
                  {speakers.map((s, i) => (
                    <option key={s.deviceId || i} value={s.deviceId}>
                      {s.label || `Speaker ${i + 1}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            ) : (
              <p className="text-xs text-neutral-500 italic p-2.5 bg-[#161622] rounded-xl border border-white/[0.06]">
                Speaker selection not supported by your browser (system default active)
              </p>
            )}
          </div>

          {/* Layer 2: Experience Effects Preferences */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="horror-effects-toggle"
                className="text-xs font-medium text-neutral-200 cursor-pointer"
              >
                Horror Reaction Animations
              </label>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  id="horror-effects-toggle"
                  type="checkbox"
                  checked={horrorEnabled}
                  onChange={(e) => onToggleHorrorEnabled?.(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-white/[0.12] rounded-full peer peer-checked:bg-[#e50914] peer-focus-visible:ring-2 peer-focus-visible:ring-rose-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>

            {horrorEnabled && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-neutral-400">Visual Intensity</span>
                <div className="flex items-center gap-1 bg-[#161622] p-1 rounded-xl border border-white/[0.08]" role="group" aria-label="Horror effect intensity">
                  <button
                    type="button"
                    onClick={() => onChangeHorrorIntensity?.('full')}
                    disabled={prefersReducedMotion}
                    aria-pressed={!prefersReducedMotion && horrorIntensity === 'full'}
                    className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      !prefersReducedMotion && horrorIntensity === 'full'
                        ? 'bg-[#e50914] text-white shadow-sm'
                        : 'text-neutral-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeHorrorIntensity?.('reduced')}
                    aria-pressed={prefersReducedMotion || horrorIntensity === 'reduced'}
                    className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                      prefersReducedMotion || horrorIntensity === 'reduced'
                        ? 'bg-[#e50914] text-white shadow-sm'
                        : 'text-neutral-300 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    Reduced
                  </button>
                </div>
              </div>
            )}

            {prefersReducedMotion && horrorEnabled && (
              <p className="text-[11px] text-neutral-400 italic">
                Reduced intensity is active because your system prefers reduced motion.
              </p>
            )}
          </div>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.08] text-white text-xs font-medium transition-all cursor-pointer active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

