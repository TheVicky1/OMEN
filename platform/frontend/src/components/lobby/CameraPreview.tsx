import { useEffect, useRef } from 'react';
import { Camera, CameraOff } from 'lucide-react';

interface CameraPreviewProps {
  stream: MediaStream | null;
  isCameraEnabled: boolean;
  onToggleCamera: () => void;
  disabled?: boolean;
}

export function CameraPreview({
  stream,
  isCameraEnabled,
  onToggleCamera,
  disabled = false,
}: CameraPreviewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const hasVideoTrack = stream && stream.getVideoTracks().length > 0 && isCameraEnabled;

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

      {/* Floating Toggle Button */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-2">
        <button
          type="button"
          onClick={onToggleCamera}
          disabled={disabled}
          title={isCameraEnabled ? 'Turn off camera' : 'Turn on camera'}
          className={`p-3 rounded-full transition-all duration-150 cursor-pointer shadow-md ${
            isCameraEnabled
              ? 'bg-neutral-800/80 hover:bg-neutral-700 text-white backdrop-blur-sm'
              : 'bg-[#e50914] hover:bg-[#c80812] text-white'
          } ${disabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`}
        >
          {isCameraEnabled ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}

