import { useState, useEffect, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, User, AlertTriangle, ShieldAlert, Video } from 'lucide-react';
import { useLocalPreview } from '../../hooks/useLocalPreview.js';
import { CameraPreview } from './CameraPreview.js';
import { AudioLevelMeter } from './AudioLevelMeter.js';
import { DeviceSelector } from './DeviceSelector.js';
import { HorrorBackdrop, OmenWordmark, CornerSpiderWeb } from '../common/HorrorBackdrop.js';
import { playUiSound, stopUiHoverSound } from '../../services/uiAudio.js';

export interface JoinMeetingConfig {
  participantName: string;
  initialCamera: boolean;
  initialMicrophone: boolean;
  cameraId?: string;
  microphoneId?: string;
  speakerId?: string;
}

interface LobbyViewProps {
  meetingId: string;
  onJoinMeeting: (config: JoinMeetingConfig) => void;
  onBackToHome: () => void;
}

export function LobbyView({ meetingId: _meetingId, onJoinMeeting, onBackToHome }: LobbyViewProps) {
  const [displayName, setDisplayName] = useState<string>(() => {
    return sessionStorage.getItem('omen_display_name') || '';
  });
  const [nameError, setNameError] = useState<string | null>(null);

  const preview = useLocalPreview();

  // Play CCTV signal-check activation sound on lobby entry
  useEffect(() => {
    playUiSound('cctvCameraOn', 0.58, 1200);
  }, []);

  // Save display name to session storage
  useEffect(() => {
    if (displayName.trim()) {
      sessionStorage.setItem('omen_display_name', displayName.trim());
    }
  }, [displayName]);

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = displayName.trim();

    if (!trimmed) {
      playUiSound('error', 0.78);
      setNameError('Please enter a display name.');
      return;
    }
    if (trimmed.length > 32) {
      playUiSound('error', 0.78);
      setNameError('Display name must be 32 characters or fewer.');
      return;
    }

    // Stop local preview tracks for clean handoff to LiveKit
    preview.cleanupPreview();
    playUiSound('enterRealmSwell', 0.85, 2000);

    onJoinMeeting({
      participantName: trimmed,
      initialCamera: preview.isCameraEnabled && !preview.permissionDenied.camera && preview.hasHardware.camera,
      initialMicrophone: preview.isMicrophoneEnabled && !preview.permissionDenied.microphone && preview.hasHardware.microphone,
      cameraId: preview.selectedCameraId,
      microphoneId: preview.selectedMicrophoneId,
      speakerId: preview.selectedSpeakerId,
    });
  };

  const isBothDenied = preview.permissionDenied.camera && preview.permissionDenied.microphone;
  const isVideoOnly = !preview.permissionDenied.camera && preview.permissionDenied.microphone;
  const isAudioOnly = preview.permissionDenied.camera && !preview.permissionDenied.microphone;

  return (
    <div className="min-h-screen bg-[#030204] text-[#f3f4f6] flex flex-col justify-between px-6 py-5 sm:px-10 relative overflow-hidden selection:bg-[#dc2626] selection:text-white">
      <HorrorBackdrop />

      {/* Top Header */}
      <header className="relative z-20 max-w-5xl w-full mx-auto flex items-center justify-between py-2 mb-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="flex items-center space-x-2 text-xs font-mono text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Home</span>
        </button>

        <div className="hidden sm:block">
          <OmenWordmark height={20} />
        </div>
      </header>

      {/* Main Container */}
      <main className="relative z-20 max-w-5xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Haunted CCTV Video Preview & Audio Meter (7 cols) */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="relative rounded-xl overflow-hidden border border-[#3a161e] shadow-[0_24px_70px_rgba(0,0,0,0.9)] bg-black">
            <CameraPreview
              stream={preview.stream}
              isCameraEnabled={preview.isCameraEnabled && !preview.permissionDenied.camera}
              onToggleCamera={preview.toggleCamera}
              disabled={preview.permissionDenied.camera || !preview.hasHardware.camera}
              isMicrophoneEnabled={preview.isMicrophoneEnabled && !preview.permissionDenied.microphone}
              onToggleMicrophone={preview.toggleMicrophone}
              micDisabled={preview.permissionDenied.microphone || !preview.hasHardware.microphone}
            />
            {/* Subtle CCTV REC badge + dark vignette overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 85% 85% at 50% 50%, transparent 58%, rgba(0, 0, 0, 0.55) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded bg-black/70 border border-white/[0.08] text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-300"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span>CAM 01 · LIVE</span>
            </div>
          </div>

          <AudioLevelMeter
            volumeLevel={preview.volumeLevel}
            isMicrophoneEnabled={preview.isMicrophoneEnabled && !preview.permissionDenied.microphone}
            onToggleMicrophone={preview.toggleMicrophone}
            disabled={preview.permissionDenied.microphone || !preview.hasHardware.microphone}
          />
        </div>

        {/* Right: Smoked-Glass Join Panel (5 cols) */}
        <div className="relative lg:col-span-5 bg-[#09070b]/88 border border-white/[0.08] rounded-xl p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.9)] backdrop-blur-md space-y-6 overflow-hidden">
          <CornerSpiderWeb className="pointer-events-none absolute top-0 right-0 w-24 h-24 text-white/[0.08] -scale-x-100" />

          <div className="relative">
            <p
              className="text-[10px] uppercase tracking-[0.28em] text-red-500/90 font-semibold mb-1.5"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              Pre-Join Signal Check
            </p>
            <h2
              className="text-xl sm:text-2xl font-bold text-white tracking-wide mb-1"
              style={{ fontFamily: '"Cinzel", Georgia, serif' }}
            >
              Ready to join?
            </h2>
            <p className="text-xs text-neutral-400">
              Set up your audio and video before entering the meeting.
            </p>
          </div>

          {/* Fallback & Permission Notices */}
          {isBothDenied && (
            <div className="relative flex items-start space-x-2.5 p-3 rounded-lg bg-amber-950/35 border border-amber-800/40 text-xs text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Media Access Blocked:</span> You can still join as a listener/viewer. To enable camera or mic, click the lock icon in your browser address bar.
              </div>
            </div>
          )}

          {isAudioOnly && (
            <div className="relative flex items-start space-x-2.5 p-3 rounded-lg bg-black/50 border border-white/[0.08] text-xs text-neutral-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Camera Unavailable:</span> Joining in Audio-Only mode.
              </div>
            </div>
          )}

          {isVideoOnly && (
            <div className="relative flex items-start space-x-2.5 p-3 rounded-lg bg-black/50 border border-white/[0.08] text-xs text-neutral-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Microphone Unavailable:</span> Joining muted in Video-Only mode.
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleJoinSubmit} className="relative space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="display-name-input" className="block text-xs font-mono text-neutral-400">
                  Your Display Name
                </label>
                {displayName && (
                  <button
                    type="button"
                    onClick={() => {
                      setDisplayName('');
                      sessionStorage.removeItem('omen_display_name');
                    }}
                    className="text-[11px] font-mono text-neutral-500 hover:text-neutral-300 transition-colors cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              <label
                htmlFor="display-name-input"
                className="flex items-center space-x-2 bg-black/60 border border-white/[0.1] focus-within:border-red-600/80 rounded-lg px-3 transition-colors cursor-text"
              >
                <User className="w-4 h-4 text-neutral-500 shrink-0 pointer-events-none" />
                <input
                  id="display-name-input"
                  type="text"
                  placeholder="e.g. Vicky Patel"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value);
                    if (nameError) setNameError(null);
                  }}
                  maxLength={32}
                  className="w-full bg-transparent py-2.5 text-sm text-white placeholder-neutral-600 outline-none"
                  autoFocus
                />
              </label>
              {nameError && (
                <p className="text-xs text-red-400 font-mono mt-1">{nameError}</p>
              )}
            </div>

            {/* Device Selectors */}
            <div className="pt-1">
              <span className="block text-xs font-mono text-neutral-400 mb-1.5">
                Hardware Devices
              </span>
              <DeviceSelector
                cameras={preview.cameras}
                microphones={preview.microphones}
                speakers={preview.speakers}
                selectedCameraId={preview.selectedCameraId}
                selectedMicrophoneId={preview.selectedMicrophoneId}
                selectedSpeakerId={preview.selectedSpeakerId}
                onSelectCamera={preview.setCameraDevice}
                onSelectMicrophone={preview.setMicrophoneDevice}
                onSelectSpeaker={preview.setSpeakerDevice}
              />
            </div>

            {/* Join Action Button */}
            <button
              type="submit"
              data-sound="none"
              data-hover-sound="ctaHoverSurge"
              onMouseLeave={() => stopUiHoverSound()}
              disabled={!displayName.trim() || preview.isLoading}
              className="group relative overflow-hidden w-full py-3.5 px-6 rounded-lg bg-gradient-to-b from-[#c81e1e] to-[#8e1414] hover:from-[#dc2626] hover:to-[#991b1b] active:scale-[0.985] disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-sm tracking-wide transition-all duration-200 shadow-[0_6px_20px_rgba(0,0,0,0.65)] flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <Video className="w-4 h-4 relative z-10 text-red-100" />
              <span className="relative z-10">
                {preview.isLoading ? 'Detecting devices...' : 'Join Meeting'}
              </span>
              <ArrowRight className="w-3.5 h-3.5 relative z-10 text-red-200/80 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 max-w-5xl w-full mx-auto text-center py-2 text-[11px] font-mono text-neutral-500/80 tracking-wider">
        Your audio and video remain private until you join the room.
      </footer>
    </div>
  );
}
