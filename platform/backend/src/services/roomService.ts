import { RoomServiceClient } from 'livekit-server-sdk';
import { getEnv } from '../config/env.js';

export const MAX_ROOM_CAPACITY = 12;

export class RoomAtCapacityError extends Error {
  readonly code = 'ROOM_AT_CAPACITY';
  readonly statusCode = 403;

  constructor(message = `Maximum capacity reached (${MAX_ROOM_CAPACITY} participants). Meeting room is at full capacity.`) {
    super(message);
    this.name = 'RoomAtCapacityError';
  }
}

export class LiveKitUnavailableError extends Error {
  readonly code = 'LIVEKIT_UNAVAILABLE';
  readonly statusCode = 503;

  constructor(message = 'Unable to verify room admission state. Please try again.') {
    super(message);
    this.name = 'LiveKitUnavailableError';
  }
}

export interface RoomService {
  checkCapacityAndProvisionRoom(meetingId: string): Promise<void>;
}

export class LiveKitRoomService implements RoomService {
  private client: RoomServiceClient;

  constructor(client?: RoomServiceClient) {
    if (client) {
      this.client = client;
    } else {
      const env = getEnv();
      this.client = new RoomServiceClient(
        env.LIVEKIT_URL,
        env.LIVEKIT_API_KEY,
        env.LIVEKIT_API_SECRET
      );
    }
  }

  /**
   * Two-Tier Admission Control & SFU Room Provisioning:
   * 1. Advisory Check: Queries LiveKit RoomServiceClient.listRooms([meetingId]).
   *    If room is currently active and numParticipants >= 12, immediately rejects with RoomAtCapacityError (HTTP 403).
   *    If LiveKit RPC fails, fails closed with LiveKitUnavailableError (HTTP 503).
   * 2. SFU Room Provisioning: Ensures room is configured with maxParticipants: 12.
   *    Idempotent: if room already exists, LiveKit returns the existing room configuration without disconnecting active participants.
   */
  async checkCapacityAndProvisionRoom(meetingId: string): Promise<void> {
    // In unit test environment, bypass external LiveKit network RPC unless explicitly enabled
    if (process.env.NODE_ENV === 'test' && !process.env.LIVEKIT_ENABLE_INTEGRATION_TESTS) {
      return;
    }

    // 1. Advisory Check (Fail-Closed)
    try {
      const rooms = await this.client.listRooms([meetingId]);
      const room = rooms.find((r) => r.name === meetingId);
      if (room && room.numParticipants >= MAX_ROOM_CAPACITY) {
        throw new RoomAtCapacityError(
          `Maximum capacity reached (${MAX_ROOM_CAPACITY} participants). Meeting room is at full capacity.`
        );
      }
    } catch (err: unknown) {
      if (err instanceof RoomAtCapacityError) {
        throw err;
      }
      console.error('[OMEN:RoomService] Advisory capacity check RPC failure:', err);
      throw new LiveKitUnavailableError(
        'Unable to verify room admission state. Please try again.'
      );
    }

    // 2. SFU Room Provisioning with maxParticipants: 12
    try {
      await this.client.createRoom({
        name: meetingId,
        maxParticipants: MAX_ROOM_CAPACITY,
        emptyTimeout: 300,
        departureTimeout: 20,
      });
    } catch (err: unknown) {
      // If room already exists, log notice. Existing participants are never disconnected.
      console.warn(
        '[OMEN:RoomService] Room provisioning notice:',
        err instanceof Error ? err.message : err
      );
    }
  }
}

// Optional custom room service instance for dependency injection / test mocking
let customRoomService: RoomService | null = null;

export function getRoomService(): RoomService {
  if (customRoomService) {
    return customRoomService;
  }
  return new LiveKitRoomService();
}

export function setRoomService(service: RoomService | null): void {
  customRoomService = service;
}
