import { VideoTrack, useIsSpeaking, useConnectionQualityIndicator } from '@livekit/components-react';
import type { TrackReferenceOrPlaceholder } from '@livekit/components-react';
import { Track, ConnectionQuality } from 'livekit-client';
import type { Participant } from 'livekit-client';
import { MicOff, SignalHigh, SignalMedium, SignalLow, SignalZero } from 'lucide-react';

export function ConnectionQualityBadge({ participant }: { participant: Participant }) {
  const { quality } = useConnectionQualityIndicator({ participant });
  const isLocal = participant.isLocal;
  const name = participant.name || (isLocal ? 'Your' : participant.identity.slice(0, 8));

  const getQualityDetails = () => {
    switch (quality) {
      case ConnectionQuality.Excellent:
        return {
          icon: <SignalHigh className="w-3.5 h-3.5 text-emerald-400" />,
          label: isLocal ? 'Your connection to server: Excellent' : `${name}'s connection to server: Excellent`,
          bg: 'bg-emerald-950/60 border-emerald-500/30 text-emerald-400',
        };
      case ConnectionQuality.Good:
        return {
          icon: <SignalMedium className="w-3.5 h-3.5 text-amber-400" />,
          label: isLocal ? 'Your connection to server: Good' : `${name}'s connection to server: Good`,
          bg: 'bg-amber-950/60 border-amber-500/30 text-amber-400',
        };
      case ConnectionQuality.Poor:
        return {
          icon: <SignalLow className="w-3.5 h-3.5 text-rose-500" />,
          label: isLocal ? 'Your connection to server: Poor' : `${name}'s connection to server: Poor`,
          bg: 'bg-rose-950/60 border-rose-500/40 text-rose-400',
        };
      case ConnectionQuality.Lost:
        return {
          icon: <SignalZero className="w-3.5 h-3.5 text-rose-500 animate-pulse" />,
          label: isLocal ? 'Your connection to server: Lost' : `${name}'s connection to server: Lost`,
          bg: 'bg-rose-950/80 border-rose-500/60 text-rose-400',
        };
      case ConnectionQuality.Unknown:
      default:
        return {
          icon: <SignalZero className="w-3.5 h-3.5 text-neutral-500" />,
          label: isLocal ? 'Your connection to server: Connecting...' : `${name}'s connection to server: Connecting...`,
          bg: 'bg-black/40 border-white/10 text-neutral-400',
        };
    }
  };

  const { icon, label, bg } = getQualityDetails();

  return (
    <div
      role="status"
      title={label}
      aria-label={label}
      className={`flex items-center space-x-1 px-1.5 py-0.5 rounded-md border text-[10px] font-mono backdrop-blur-md shadow-sm transition-colors ${bg}`}
    >
      {icon}
    </div>
  );
}

interface ParticipantTileProps {
  trackRef: TrackReferenceOrPlaceholder;
}

export function ParticipantTile({ trackRef }: ParticipantTileProps) {
  const { participant, source, publication } = trackRef;
  const isSpeaking = useIsSpeaking(participant);

  const isLocal = participant.isLocal;
  const isCamera = source === Track.Source.Camera;
  const isVideoEnabled = publication && !publication.isMuted && publication.track;

  const displayName = participant.name || (isLocal ? 'You' : participant.identity.slice(0, 8));
  const initials = displayName.charAt(0).toUpperCase();

  const isMicMuted = !participant.isMicrophoneEnabled;

  return (
    <div
      className={`relative w-full h-full bg-[#09070b] rounded-xl overflow-hidden flex items-center justify-center transition-all duration-150 border ${
        isSpeaking
          ? 'border-emerald-500/80 shadow-[0_0_24px_rgba(16,185,129,0.18)]'
          : 'border-white/[0.09] shadow-[0_20px_60px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Connection Quality Indicator (Top Left) */}
      <div className="absolute top-3 left-3 z-10">
        <ConnectionQualityBadge participant={participant} />
      </div>
      {/* Video Stream or Avatar Fallback */}
      {isVideoEnabled ? (
        <VideoTrack
          trackRef={trackRef}
          className={`w-full h-full object-cover ${isLocal && isCamera ? 'transform -scale-x-100' : ''}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#140e18] border border-white/[0.1] flex items-center justify-center text-white font-bold text-xl sm:text-2xl shadow-inner font-mono">
            {initials}
          </div>
          <span className="text-xs text-neutral-400 font-mono">Camera off</span>
        </div>
      )}

      {/* Bottom Name & Status Badge */}
      <div className="absolute bottom-3 left-3 flex items-center space-x-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-xs text-white max-w-[80%]">
        <span className="truncate font-medium">
          {displayName} {isLocal && <span className="text-neutral-400 font-normal">(You)</span>}
        </span>
        {isMicMuted && (
          <MicOff className="w-3.5 h-3.5 text-red-400 shrink-0 ml-1" />
        )}
      </div>

      {/* Speaking Indicator Badge (Top Right) */}
      {isSpeaking && (
        <div className="absolute top-3 right-3 flex items-center space-x-1 bg-emerald-950/80 border border-emerald-500/60 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-mono animate-pulse">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>Speaking</span>
        </div>
      )}
    </div>
  );
}

