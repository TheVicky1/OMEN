import { Mic, MicOff } from 'lucide-react';

interface AudioLevelMeterProps {
  volumeLevel: number;
  isMicrophoneEnabled: boolean;
  onToggleMicrophone: () => void;
  disabled?: boolean;
}

export function AudioLevelMeter({
  volumeLevel,
  isMicrophoneEnabled,
  onToggleMicrophone,
  disabled = false,
}: AudioLevelMeterProps) {
  const activeLevel = isMicrophoneEnabled ? volumeLevel : 0;

  return (
    <div className="flex items-center space-x-3 bg-[#09070b]/88 border border-white/[0.08] rounded-xl p-3 backdrop-blur-md">
      {/* Mic toggle button */}
      <button
        type="button"
        data-sound="deviceSwitch"
        onClick={onToggleMicrophone}
        disabled={disabled}
        title={isMicrophoneEnabled ? 'Mute microphone' : 'Unmute microphone'}
        className={`p-2.5 rounded-lg transition-colors cursor-pointer ${
          isMicrophoneEnabled
            ? 'bg-neutral-800 hover:bg-neutral-700 text-white'
            : 'bg-[#e50914] hover:bg-[#c80812] text-white'
        } ${disabled ? 'opacity-40 cursor-not-allowed' : 'active:scale-95'}`}
      >
        {isMicrophoneEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
      </button>

      {/* Visual Volume Meter Bar */}
      <div className="flex-1 flex flex-col justify-center space-y-1">
        <div className="flex justify-between items-center text-[11px] font-mono text-neutral-400">
          <span>Microphone Input</span>
          <span>{isMicrophoneEnabled ? `${activeLevel}%` : 'Muted'}</span>
        </div>

        <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden border border-[#222233]">
          <div
            className={`h-full transition-all duration-75 rounded-full ${
              activeLevel > 70
                ? 'bg-amber-400'
                : activeLevel > 0
                ? 'bg-emerald-400'
                : 'bg-transparent'
            }`}
            style={{ width: `${activeLevel}%` }}
          />
        </div>
      </div>
    </div>
  );
}

