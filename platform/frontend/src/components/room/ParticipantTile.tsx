import { VideoTrack, useIsSpeaking } from '@livekit/components-react';
import type { TrackReferenceOrPlaceholder } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { MicOff } from 'lucide-react';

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
      className={`relative w-full h-full bg-[#0d0d14] rounded-xl overflow-hidden flex items-center justify-center transition-all duration-150 border-2 ${
        isSpeaking
          ? 'border-emerald-500 shadow-lg shadow-emerald-500/20'
          : 'border-[#1b1b28]'
      }`}
    >
      {/* Video Stream or Avatar Fallback */}
      {isVideoEnabled ? (
        <VideoTrack
          trackRef={trackRef}
          className={`w-full h-full object-cover ${isLocal && isCamera ? 'transform -scale-x-100' : ''}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#181824] border border-[#26263a] flex items-center justify-center text-white font-bold text-xl sm:text-2xl shadow-inner font-mono">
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

