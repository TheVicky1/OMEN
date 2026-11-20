import { useTracks } from '@livekit/components-react';
import { Track } from 'livekit-client';
import { ParticipantTile } from './ParticipantTile.js';
import { ScreenShareStage } from './ScreenShareStage.js';

export function VideoGrid() {
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare], {
    onlySubscribed: false,
  });

  const screenShareTrack = tracks.find(
    (t) => t.source === Track.Source.ScreenShare && t.publication && !t.publication.isMuted
  );

  const cameraTracks = tracks.filter((t) => t.source === Track.Source.Camera);

  // If someone is sharing screen, transition to Stage mode
  if (screenShareTrack) {
    return <ScreenShareStage screenTrack={screenShareTrack} cameraTracks={cameraTracks} />;
  }

  const count = cameraTracks.length;

  // Adaptive Grid Column Calculator
  const getGridClass = () => {
    if (count <= 1) return 'grid-cols-1 max-w-4xl max-h-[75vh]';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2 max-w-5xl';
    if (count <= 4) return 'grid-cols-2 max-w-5xl';
    if (count <= 6) return 'grid-cols-2 md:grid-cols-3 max-w-6xl';
    return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-7xl';
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4 overflow-hidden">
      <div className={`w-full h-full grid gap-4 items-center justify-center ${getGridClass()}`}>
        {cameraTracks.map((trackRef) => (
          <div
            key={trackRef.participant.identity}
            className="w-full h-full min-h-[180px] max-h-[70vh] aspect-video"
          >
            <ParticipantTile trackRef={trackRef} />
          </div>
        ))}
      </div>
    </div>
  );
}

