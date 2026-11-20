import { VideoTrack, isTrackReference } from '@livekit/components-react';
import type { TrackReferenceOrPlaceholder } from '@livekit/components-react';
import { Monitor } from 'lucide-react';
import { ParticipantTile } from './ParticipantTile.js';

interface ScreenShareStageProps {
  screenTrack: TrackReferenceOrPlaceholder;
  cameraTracks: TrackReferenceOrPlaceholder[];
}

export function ScreenShareStage({ screenTrack, cameraTracks }: ScreenShareStageProps) {
  const presenterName = screenTrack.participant.name || screenTrack.participant.identity.slice(0, 8);
  const isLocal = screenTrack.participant.isLocal;

  return (
    <div className="w-full h-full flex flex-col lg:flex-row gap-4 p-4 overflow-hidden">
      {/* Main Screen Share Stage */}
      <div className="flex-1 relative bg-black border border-[#1f1f2e] rounded-xl overflow-hidden flex items-center justify-center shadow-2xl">
        {isTrackReference(screenTrack) && (
          <VideoTrack trackRef={screenTrack} className="w-full h-full object-contain" />
        )}

        {/* Presenter Banner */}
        <div className="absolute top-3 left-3 flex items-center space-x-2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs text-white">
          <Monitor className="w-4 h-4 text-[#e50914]" />
          <span>
            {isLocal ? 'You are presenting' : `${presenterName} is presenting`}
          </span>
        </div>
      </div>

      {/* Participant Filmstrip */}
      <div className="h-32 lg:h-full lg:w-64 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-y-auto shrink-0 pb-2 lg:pb-0">
        {cameraTracks.map((trackRef) => (
          <div key={trackRef.participant.identity} className="h-full lg:h-44 aspect-video shrink-0">
            <ParticipantTile trackRef={trackRef} />
          </div>
        ))}
      </div>
    </div>
  );
}

