import { Video, Mic, Volume2 } from 'lucide-react';
import { useAudioOutputSupport } from '../../hooks/useAudioOutputSupport.js';
import { playUiSound } from '../../services/uiAudio.js';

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
  'relative flex items-center bg-black/60 border border-white/[0.1] focus-within:border-red-600/80 rounded-lg text-sm overflow-hidden transition-colors';
const iconCls = 'pointer-events-none absolute left-3 w-4 h-4 text-neutral-400 shrink-0';
const selectCls =
  'w-full bg-transparent text-white text-xs outline-none cursor-pointer truncate pl-9 pr-3 py-2.5 disabled:opacity-40 disabled:cursor-not-allowed [color-scheme:dark]';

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
        <Video className={iconCls} />
        <select
          value={selectedCameraId}
          data-sound="none"
          onChange={(e) => {
            playUiSound('deviceSwitch', 0.72);
            onSelectCamera(e.target.value);
          }}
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
        <Mic className={iconCls} />
        <select
          value={selectedMicrophoneId}
          data-sound="none"
          onChange={(e) => {
            playUiSound('deviceSwitch', 0.72);
            onSelectMicrophone(e.target.value);
          }}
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
        <Volume2 className={iconCls} />
        {isAudioOutputSupported ? (
          <select
            value={selectedSpeakerId}
            data-sound="none"
            onChange={(e) => {
              playUiSound('deviceSwitch', 0.72);
              onSelectSpeaker(e.target.value);
            }}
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
