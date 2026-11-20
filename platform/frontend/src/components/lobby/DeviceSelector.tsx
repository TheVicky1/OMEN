import { Video, Mic, Volume2 } from 'lucide-react';
import { useAudioOutputSupport } from '../../hooks/useAudioOutputSupport.js';

interface DeviceSelectorProps {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
  selectedCameraId: string;
  selectedMicrophoneId: string;
  selectedSpeakerId: string;
  onSelectCamera: (deviceId: string) => void;
  onSelectMicrophone: (deviceId: string) => void;
  onSelectSpeaker: (deviceId: string) => void;
}

export function DeviceSelector({
  cameras,
  microphones,
  speakers,
  selectedCameraId,
  selectedMicrophoneId,
  selectedSpeakerId,
  onSelectCamera,
  onSelectMicrophone,
  onSelectSpeaker,
}: DeviceSelectorProps) {
  const isAudioOutputSupported = useAudioOutputSupport();

  return (
    <div className="space-y-3">
      {/* Camera Select */}
      <div className="flex items-center space-x-2 bg-[#11111a] border border-[#1f1f2e] rounded-xl px-3 py-2 text-sm">
        <Video className="w-4 h-4 text-neutral-400 shrink-0" />
        <select
          value={selectedCameraId}
          onChange={(e) => onSelectCamera(e.target.value)}
          disabled={cameras.length === 0}
          aria-label="Select camera"
          className="flex-1 bg-transparent text-white text-xs outline-none cursor-pointer truncate disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {cameras.length === 0 ? (
            <option value="">No cameras detected</option>
          ) : (
            cameras.map((c, idx) => (
              <option key={c.deviceId || idx} value={c.deviceId} className="bg-[#14141e] text-white">
                {c.label || `Camera ${idx + 1}`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Microphone Select */}
      <div className="flex items-center space-x-2 bg-[#11111a] border border-[#1f1f2e] rounded-xl px-3 py-2 text-sm">
        <Mic className="w-4 h-4 text-neutral-400 shrink-0" />
        <select
          value={selectedMicrophoneId}
          onChange={(e) => onSelectMicrophone(e.target.value)}
          disabled={microphones.length === 0}
          aria-label="Select microphone"
          className="flex-1 bg-transparent text-white text-xs outline-none cursor-pointer truncate disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {microphones.length === 0 ? (
            <option value="">No microphones detected</option>
          ) : (
            microphones.map((m, idx) => (
              <option key={m.deviceId || idx} value={m.deviceId} className="bg-[#14141e] text-white">
                {m.label || `Microphone ${idx + 1}`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Speaker / Audio Output Select */}
      <div className="flex items-center space-x-2 bg-[#11111a] border border-[#1f1f2e] rounded-xl px-3 py-2 text-sm">
        <Volume2 className="w-4 h-4 text-neutral-400 shrink-0" />
        {isAudioOutputSupported ? (
          <select
            value={selectedSpeakerId}
            onChange={(e) => onSelectSpeaker(e.target.value)}
            disabled={speakers.length === 0}
            aria-label="Select speaker"
            className="flex-1 bg-transparent text-white text-xs outline-none cursor-pointer truncate disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {speakers.length === 0 ? (
              <option value="">Default Speaker</option>
            ) : (
              speakers.map((s, idx) => (
                <option key={s.deviceId || idx} value={s.deviceId} className="bg-[#14141e] text-white">
                  {s.label || `Speaker ${idx + 1}`}
                </option>
              ))
            )}
          </select>
        ) : (
          <span className="text-xs text-neutral-500 italic truncate" title="Speaker switching is not supported by your browser. Default output will be used.">
            System Default Speaker (Browser-managed)
          </span>
        )}
      </div>
    </div>
  );
}

