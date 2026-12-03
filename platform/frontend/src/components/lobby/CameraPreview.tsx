import { useEffect, useRef } from 'react';
import { Camera, CameraOff, Mic, MicOff } from 'lucide-react';
import { playUiSound } from '../../services/uiAudio.js';

interface CameraPreviewProps {
  stream: MediaStream | null;
  isCameraEnabled: boolean;
  onToggleCamera: () => void;
  disabled?: boolean;
  isMicrophoneEnabled?: boolean;
  onToggleMicrophone?: () => void;
  micDisabled?: boolean;
}

export function CameraPreview({
  stream,
  isCameraEnabled,
  onToggleCamera,
  disabled = false,
  isMicrophoneEnabled = true,
  onToggleMicrophone,
  micDisabled = false,
}: CameraPreviewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const hasVideoTrack = Boolean(stream && stream.getVideoTracks().length > 0 && isCameraEnabled);

  useEffect(() => {
    if (hasVideoTrack && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(() => {});
    }
  }, [stream, hasVideoTrack]);

  return (
    <div className="relative w-full aspect-video bg-[#0a0a0f] border border-[#1f1f2e] rounded-xl overflow-hidden flex items-center justify-center shadow-lg">
      {hasVideoTrack ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-cover transform -scale-x-100"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-neutral-500 space-y-2 p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[#14141e] border border-[#222233] flex items-center justify-center text-neutral-400">
            <CameraOff className="w-8 h-8 text-neutral-500" />
          </div>
          <span className="text-xs font-mono text-neutral-400">Camera is off or unavailable</span>
        </div>
      )}

      {/* Floating Camera & Mic Toggle Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-3 z-10">
        {onToggleMicrophone && (
          <button
            type="button"
            data-sound="deviceSwitch"
            onClick={onToggleMicrophone}
            disabled={micDisabled}
            title={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
            className={`p-3 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
              isMicrophoneEnabled
                ? 'bg-neutral-900/80 hover:bg-neutral-800 text-white border border-white/10 backdrop-blur-sm'
                : 'bg-[#b91c1c] hover:bg-[#dc2626] text-white border border-red-500/40'
            } ${micDisabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`}
          >
            {isMicrophoneEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
        )}

        <button
          type="button"
          data-sound="none"
          onClick={() => {
            playUiSound(isCameraEnabled ? 'deviceSwitch' : 'cctvCameraOn', 0.62);
            onToggleCamera();
          }}
          disabled={disabled}
          title={isCameraEnabled ? 'Turn off camera' : 'Turn on camera'}
          className={`p-3 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
            isCameraEnabled
              ? 'bg-neutral-900/80 hover:bg-neutral-800 text-white border border-white/10 backdrop-blur-sm'
              : 'bg-[#b91c1c] hover:bg-[#dc2626] text-white border border-red-500/40'
          } ${disabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`}
        >
          {isCameraEnabled ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}

