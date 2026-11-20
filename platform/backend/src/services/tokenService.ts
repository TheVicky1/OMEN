import { AccessToken, TrackSource } from 'livekit-server-sdk';
import { getEnv } from '../config/env.js';
import { getRoomService, type RoomService } from './roomService.js';
import { getAdmissionCoordinator, type AdmissionCoordinator } from './admissionCoordinator.js';

export interface TokenResult {
  token: string;
  identity: string;
  room: string;
  expiresIn: number;
  wsUrl: string;
}

export async function createMeetingToken(
  meetingId: string,
  participantName: string,
  participantIdentity?: string,
  roomService: RoomService = getRoomService(),
  coordinator: AdmissionCoordinator = getAdmissionCoordinator()
): Promise<TokenResult> {
  // 1. Authoritative Admission Lease: Acquired under per-room FIFO mutex with fail-closed & idempotency safety
  const lease = await coordinator.acquireAdmissionLease(meetingId, participantIdentity);
  const identity = lease.identity;

  // 2. Ensure room is provisioned idempotently with maxParticipants: 12
  try {
    await roomService.checkCapacityAndProvisionRoom(meetingId);
  } catch (err) {
    console.warn('[OMEN:TokenService] Room provisioning notice:', err);
  }

  const env = getEnv();
  // Join Authorization Window: 60 seconds (strictly coupled with reservation TTL)
  const ttl = coordinator.JOIN_WINDOW_SECONDS;

  try {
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
  } catch (error) {
    // Immediate rollback of ephemeral lease on signing / token creation failure
    coordinator.releaseAdmissionLease(meetingId, identity);
    throw error;
  }
}
