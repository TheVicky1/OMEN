import { AccessToken, TrackSource } from 'livekit-server-sdk';
import { getEnv } from '../config/env.js';
import { generateParticipantIdentity } from '../utils/identity.js';

export interface TokenResult {
  token: string;
  identity: string;
  room: string;
  expiresIn: number;
  wsUrl: string;
}

export async function createMeetingToken(
  meetingId: string,
  participantName: string
): Promise<TokenResult> {
  const env = getEnv();
  const identity = generateParticipantIdentity();
  const ttl = env.TOKEN_TTL_SECONDS;

  const accessToken = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
    identity,
    name: participantName,
    ttl,
  });

  // Explicit Layer 1 VideoGrant configuration - zero reliance on SDK defaults
  accessToken.addGrant({
    roomJoin: true,
    room: meetingId,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
    canPublishSources: [
      TrackSource.CAMERA,
      TrackSource.MICROPHONE,
      TrackSource.SCREEN_SHARE,
    ],
    roomAdmin: false,
    roomCreate: false,
    roomList: false,
    roomRecord: false,
    ingressAdmin: false,
  });

  const token = await accessToken.toJwt();

  return {
    token,
    identity,
    room: meetingId,
    expiresIn: ttl,
    wsUrl: env.LIVEKIT_URL,
  };
}
