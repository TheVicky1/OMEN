import { useState, useEffect, useRef } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { X, Settings, Video, Mic, Volume2, ChevronDown } from 'lucide-react';
import { useAudioOutputSupport } from '../../hooks/useAudioOutputSupport.js';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import type { HorrorIntensity } from '../../hooks/useHorrorPreferences.js';
import { playUiSound } from '../../services/uiAudio.js';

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
      playUiSound('deviceSwitch', 0.72);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch camera:', err);
      playUiSound('error', 0.78);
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
      playUiSound('deviceSwitch', 0.72);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch microphone:', err);
      playUiSound('error', 0.78);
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
      playUiSound('deviceSwitch', 0.72);
    } catch (err) {
      console.error('[OMEN:Settings] Failed to switch speaker:', err);
      playUiSound('error', 0.78);
      setActiveSpeakerId(previous);
      setErrorMessage('Failed to switch speaker. Reverted to previous device.');
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-settings-title"
        className="relative w-full max-w-md bg-[#09070b]/95 border border-white/[0.09] rounded-xl shadow-[0_28px_80px_rgba(0,0,0,0.92)] p-6 sm:p-7 space-y-5 animate-fadeIn focus-visible:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close device settings dialog"
          className="absolute top-5 right-5 p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-1">
          <p
            className="text-[10px] uppercase tracking-[0.26em] text-red-500/90 font-semibold mb-1"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            Audio &amp; Visuals
          </p>
          <h2
            id="device-settings-title"
            className="text-xl font-bold text-white tracking-wide flex items-center gap-2"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            <Settings className="w-4 h-4 text-red-400" />
            <span>Device Settings</span>
          </h2>
        </div>

        {errorMessage && (
          <div className="bg-red-950/40 border border-red-800/50 rounded-lg px-3.5 py-2.5 text-xs text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="space-y-4">
          {/* Camera Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="camera-device-select" className="flex items-center gap-2 text-xs font-mono text-neutral-400">
              <Video className="w-3.5 h-3.5 text-red-400" />
              <span>Camera</span>
            </label>
            <div className="relative">
              <select
                id="camera-device-select"
                aria-label="Select camera"
                value={activeCameraId}
                onChange={(e) => handleCameraChange(e.target.value)}
                className="w-full appearance-none bg-black/60 border border-white/[0.1] hover:border-white/20 focus:border-red-600/80 rounded-lg pl-3.5 pr-9 py-2.5 text-sm text-white outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#09070b] text-white">Default / Selected Camera</option>
                {cameras.map((c, i) => (
                  <option key={c.deviceId || i} value={c.deviceId} className="bg-[#09070b] text-white">
                    {c.label || `Camera ${i + 1}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Microphone Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="mic-device-select" className="flex items-center gap-2 text-xs font-mono text-neutral-400">
              <Mic className="w-3.5 h-3.5 text-red-400" />
              <span>Microphone</span>
            </label>
            <div className="relative">
              <select
                id="mic-device-select"
                aria-label="Select microphone"
                value={activeMicrophoneId}
                onChange={(e) => handleMicrophoneChange(e.target.value)}
                className="w-full appearance-none bg-black/60 border border-white/[0.1] hover:border-white/20 focus:border-red-600/80 rounded-lg pl-3.5 pr-9 py-2.5 text-sm text-white outline-none cursor-pointer transition-colors"
              >
                <option value="" className="bg-[#09070b] text-white">Default / Selected Microphone</option>
                {microphones.map((m, i) => (
                  <option key={m.deviceId || i} value={m.deviceId} className="bg-[#09070b] text-white">
                    {m.label || `Microphone ${i + 1}`}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Speaker Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="speaker-device-select" className="flex items-center gap-2 text-xs font-mono text-neutral-400">
              <Volume2 className="w-3.5 h-3.5 text-red-400" />
              <span>Speaker</span>
            </label>
            {isAudioOutputSupported ? (
              <div className="relative">
                <select
                  id="speaker-device-select"
                  aria-label="Select speaker"
                  value={activeSpeakerId}
                  onChange={(e) => handleSpeakerChange(e.target.value)}
                  className="w-full appearance-none bg-black/60 border border-white/[0.1] hover:border-white/20 focus:border-red-600/80 rounded-lg pl-3.5 pr-9 py-2.5 text-sm text-white outline-none cursor-pointer transition-colors"
                >
                  <option value="" className="bg-[#09070b] text-white">Default / Selected Speaker</option>
                  {speakers.map((s, i) => (
                    <option key={s.deviceId || i} value={s.deviceId} className="bg-[#09070b] text-white">
                      {s.label || `Speaker ${i + 1}`}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-neutral-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            ) : (
              <p className="text-xs text-neutral-500 italic p-2.5 bg-black/60 rounded-lg border border-white/[0.08]">
                Speaker selection not supported by your browser (system default active)
              </p>
            )}
          </div>

          {/* Layer 2: Experience Effects Preferences */}
          <div className="pt-4 border-t border-white/[0.08] space-y-3.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="horror-effects-toggle"
                className="text-xs font-mono text-neutral-300 cursor-pointer"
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
                <div className="w-9 h-5 bg-white/[0.12] rounded-full peer peer-checked:bg-[#b91c1c] peer-focus-visible:ring-2 peer-focus-visible:ring-red-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>

            {horrorEnabled && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-neutral-400">Visual Intensity</span>
                <div className="flex items-center gap-1 bg-black/60 p-1 rounded-lg border border-white/[0.1]" role="group" aria-label="Horror effect intensity">
                  <button
                    type="button"
                    onClick={() => onChangeHorrorIntensity?.('full')}
                    disabled={prefersReducedMotion}
                    aria-pressed={!prefersReducedMotion && horrorIntensity === 'full'}
                    className={`px-3 py-1 rounded-md text-xs font-mono transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      !prefersReducedMotion && horrorIntensity === 'full'
                        ? 'bg-[#b91c1c] text-white shadow-sm'
                        : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
                    }`}
                  >
                    Full
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeHorrorIntensity?.('reduced')}
                    aria-pressed={prefersReducedMotion || horrorIntensity === 'reduced'}
                    className={`px-3 py-1 rounded-md text-xs font-mono transition-all cursor-pointer ${
                      prefersReducedMotion || horrorIntensity === 'reduced'
                        ? 'bg-[#b91c1c] text-white shadow-sm'
                        : 'text-neutral-400 hover:text-white hover:bg-white/[0.05]'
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

        <div className="pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-lg bg-[#b91c1c] hover:bg-[#dc2626] text-white text-sm font-semibold transition-colors cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

