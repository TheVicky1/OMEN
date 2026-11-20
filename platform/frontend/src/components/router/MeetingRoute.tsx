import { useState } from 'react';
import { LobbyView, type JoinMeetingConfig } from '../lobby/LobbyView.js';
import { MeetingRoom } from '../room/MeetingRoom.js';

interface MeetingRouteProps {
  meetingId: string;
  onBackToHome: () => void;
}

export function MeetingRoute({ meetingId, onBackToHome }: MeetingRouteProps) {
  const [joinedConfig, setJoinedConfig] = useState<JoinMeetingConfig | null>(null);

  if (!joinedConfig) {
    return (
      <LobbyView
        meetingId={meetingId}
        onJoinMeeting={(config) => setJoinedConfig(config)}
        onBackToHome={onBackToHome}
      />
    );
  }

  return (
    <MeetingRoom
      meetingId={meetingId}
      config={joinedConfig}
      onLeave={() => {
        setJoinedConfig(null);
        onBackToHome();
      }}
    />
  );
}

