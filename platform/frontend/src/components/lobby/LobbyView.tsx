import { useState, useEffect, type FormEvent } from 'react';
import { ArrowLeft, User, AlertTriangle, ShieldAlert, Sparkles } from 'lucide-react';
import { useLocalPreview } from '../../hooks/useLocalPreview.js';
import { CameraPreview } from './CameraPreview.js';
import { AudioLevelMeter } from './AudioLevelMeter.js';
import { DeviceSelector } from './DeviceSelector.js';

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

export function LobbyView({ meetingId, onJoinMeeting, onBackToHome }: LobbyViewProps) {
  const [displayName, setDisplayName] = useState<string>(() => {
    return sessionStorage.getItem('omen_display_name') || '';
  });
  const [nameError, setNameError] = useState<string | null>(null);

  const preview = useLocalPreview();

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
      setNameError('Please enter a display name.');
      return;
    }
    if (trimmed.length > 32) {
      setNameError('Display name must be 32 characters or fewer.');
      return;
    }

    // Stop local preview tracks for clean handoff to LiveKit
    preview.cleanupPreview();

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
    <div className="min-h-screen bg-[#050507] text-[#f3f4f6] flex flex-col p-6 selection:bg-[#e50914] selection:text-white">
      {/* Top Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between py-2 mb-4">
        <button
          type="button"
          onClick={onBackToHome}
          className="flex items-center space-x-2 text-xs font-mono text-neutral-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit to Home</span>
        </button>

        <div className="text-xs font-mono text-neutral-400">
          Room: <span className="text-neutral-300 font-semibold">{meetingId.slice(0, 8)}...</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-5xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left: Video Preview & Audio Meter (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <CameraPreview
            stream={preview.stream}
            isCameraEnabled={preview.isCameraEnabled && !preview.permissionDenied.camera}
            onToggleCamera={preview.toggleCamera}
            disabled={preview.permissionDenied.camera || !preview.hasHardware.camera}
          />

          <AudioLevelMeter
            volumeLevel={preview.volumeLevel}
            isMicrophoneEnabled={preview.isMicrophoneEnabled && !preview.permissionDenied.microphone}
            onToggleMicrophone={preview.toggleMicrophone}
            disabled={preview.permissionDenied.microphone || !preview.hasHardware.microphone}
          />
        </div>

        {/* Right: Join Configuration Card (5 cols) */}
        <div className="lg:col-span-5 bg-[#0d0d12] border border-[#1f1f2e] rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight mb-1">
              Ready to join?
            </h2>
            <p className="text-xs text-neutral-400">
              Set up your audio and video before entering the meeting.
            </p>
          </div>

          {/* Fallback & Permission Notices */}
          {isBothDenied && (
            <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-amber-950/40 border border-amber-800/40 text-xs text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Media Access Blocked:</span> You can still join as a listener/viewer. To enable camera or mic, click the lock icon in your browser address bar.
              </div>
            </div>
          )}

          {isAudioOnly && (
            <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-neutral-900 border border-neutral-700/50 text-xs text-neutral-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Camera Unavailable:</span> Joining in Audio-Only mode.
              </div>
            </div>
          )}

          {isVideoOnly && (
            <div className="flex items-start space-x-2.5 p-3 rounded-xl bg-neutral-900 border border-neutral-700/50 text-xs text-neutral-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-white">Microphone Unavailable:</span> Joining muted in Video-Only mode.
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleJoinSubmit} className="space-y-4">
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
              <div className="flex items-center space-x-2 bg-[#14141e] border border-[#2a2a3e] focus-within:border-[#e50914] rounded-xl px-3 py-2.5">
                <User className="w-4 h-4 text-neutral-500 shrink-0" />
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
                  className="w-full bg-transparent text-sm text-white placeholder-neutral-500 outline-none"
                  autoFocus
                />
              </div>
              {nameError && (
                <p className="text-xs text-red-400 font-mono mt-1">{nameError}</p>
              )}
            </div>

            {/* Device Selectors */}
            <div className="pt-2">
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
              disabled={!displayName.trim() || preview.isLoading}
              className="w-full py-3.5 px-6 rounded-xl bg-[#e50914] hover:bg-[#c80812] active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm transition-all shadow-lg shadow-[#e50914]/20 flex items-center justify-center space-x-2 cursor-pointer mt-4"
            >
              <Sparkles className="w-4 h-4" />
              <span>{preview.isLoading ? 'Detecting devices...' : 'Join Meeting'}</span>
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center py-2 text-xs font-mono text-neutral-400">
        OMEN Pre-Join Lobby — Zero cloud tracks published until you click Join
      </footer>
    </div>
  );
}

