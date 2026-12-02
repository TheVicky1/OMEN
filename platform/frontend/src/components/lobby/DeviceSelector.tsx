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

const rowCls =
  'flex items-center space-x-2 bg-black/60 border border-white/[0.1] rounded-lg px-3 py-2 text-sm overflow-hidden';
const selectCls =
  'flex-1 min-w-0 w-full bg-transparent text-white text-xs outline-none cursor-pointer truncate disabled:opacity-40 disabled:cursor-not-allowed [color-scheme:dark]';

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
    <div className="space-y-2.5">
      {/* Camera Select */}
      <div className={rowCls}>
        <Video className="w-4 h-4 text-neutral-400 shrink-0" />
        <select
          value={selectedCameraId}
          onChange={(e) => onSelectCamera(e.target.value)}
          disabled={cameras.length === 0}
          aria-label="Select camera"
          className={selectCls}
        >
          {cameras.length === 0 ? (
            <option value="" className="bg-[#09070b] text-white">No cameras detected</option>
          ) : (
            cameras.map((c, idx) => (
              <option key={c.deviceId || idx} value={c.deviceId} className="bg-[#09070b] text-white">
                {c.label || `Camera ${idx + 1}`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Microphone Select */}
      <div className={rowCls}>
        <Mic className="w-4 h-4 text-neutral-400 shrink-0" />
        <select
          value={selectedMicrophoneId}
          onChange={(e) => onSelectMicrophone(e.target.value)}
          disabled={microphones.length === 0}
          aria-label="Select microphone"
          className={selectCls}
        >
          {microphones.length === 0 ? (
            <option value="" className="bg-[#09070b] text-white">No microphones detected</option>
          ) : (
            microphones.map((m, idx) => (
              <option key={m.deviceId || idx} value={m.deviceId} className="bg-[#09070b] text-white">
                {m.label || `Microphone ${idx + 1}`}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Speaker / Audio Output Select */}
      <div className={rowCls}>
        <Volume2 className="w-4 h-4 text-neutral-400 shrink-0" />
        {isAudioOutputSupported ? (
          <select
            value={selectedSpeakerId}
            onChange={(e) => onSelectSpeaker(e.target.value)}
            disabled={speakers.length === 0}
            aria-label="Select speaker"
            className={selectCls}
          >
            {speakers.length === 0 ? (
              <option value="" className="bg-[#09070b] text-white">Default Speaker</option>
            ) : (
              speakers.map((s, idx) => (
                <option key={s.deviceId || idx} value={s.deviceId} className="bg-[#09070b] text-white">
                  {s.label || `Speaker ${idx + 1}`}
                </option>
              ))
            )}
          </select>
        ) : (
          <span
            className="text-xs text-neutral-500 italic truncate min-w-0"
            title="Speaker switching is not supported by your browser. Default output will be used."
          >
            System Default Speaker (Browser-managed)
          </span>
        )}
      </div>
    </div>
  );
}
