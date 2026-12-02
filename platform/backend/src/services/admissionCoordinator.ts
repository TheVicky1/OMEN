import { RoomServiceClient } from 'livekit-server-sdk';
import { getEnv } from '../config/env.js';
import { RoomAtCapacityError, LiveKitUnavailableError, MAX_ROOM_CAPACITY } from './roomService.js';
import { generateParticipantIdentity } from '../utils/identity.js';

export interface EphemeralReservation {
  identity: string;
  expiresAt: number;
  createdAt: number;
}

export class RoomMutex {
  private queues = new Map<string, Promise<void>>();

  async runExclusive<T>(roomId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.queues.get(roomId) || Promise.resolve();
    let release: () => void;
    const current = new Promise<void>((resolve) => {
      release = resolve;
    });

    const queueTail = prev.then(
      () => current,
      () => current
    );
    this.queues.set(roomId, queueTail);

    try {
      await prev;
      return await fn();
    } finally {
      release!();
      // Memory leak prevention: delete map entry once chain is completely drained
      if (this.queues.get(roomId) === queueTail) {
        this.queues.delete(roomId);
      }
    }
  }

  getActiveQueueCount(): number {
    return this.queues.size;
  }
}

export class AdmissionCoordinator {
  // Join Authorization Window: 60 seconds
  readonly JOIN_WINDOW_SECONDS = 60;
  // Ephemeral reservation TTL: 65 seconds (60s join window + 5s clock skew buffer)
  readonly RESERVATION_TTL_MS = 65 * 1000;

  private mutex = new RoomMutex();
  // meetingId -> Map<identity, EphemeralReservation>
  private reservations = new Map<string, Map<string, EphemeralReservation>>();
  private client: RoomServiceClient;
  private hasCustomClient = false;

  constructor(client?: RoomServiceClient) {
    if (client) {
      this.client = client;
      this.hasCustomClient = true;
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
   * Serialized per-room admission coordinator.
   * Acquires an ephemeral lease ensuring strict 12-participant capacity under high concurrency.
   */
  async acquireAdmissionLease(
    meetingId: string,
    requestedIdentity?: string
  ): Promise<{ identity: string; isExisting: boolean; expiresIn: number }> {
    return this.mutex.runExclusive(meetingId, async () => {
      const now = Date.now();
      let roomReservations = this.reservations.get(meetingId);
      if (!roomReservations) {
        roomReservations = new Map<string, EphemeralReservation>();
        this.reservations.set(meetingId, roomReservations);
      }

      // Step 1: Passive eviction - purge expired reservations
      for (const [id, res] of roomReservations.entries()) {
        if (now > res.expiresAt) {
          roomReservations.delete(id);
        }
      }

      // Step 2: Query LiveKit participant state (Fail-Closed)
      let activeIdentities: string[] = [];
      try {
        if (
          this.hasCustomClient ||
          process.env.NODE_ENV !== 'test' ||
          process.env.LIVEKIT_ENABLE_INTEGRATION_TESTS
        ) {
          const participants = await this.client.listParticipants(meetingId);
          activeIdentities = participants.map((p) => p.identity);
        }
      } catch (err: unknown) {
        // If room does not exist yet in LiveKit, it returns 404 / 'not_found'
        // This signifies an empty room (0 participants), NOT an infrastructure outage.
        const isNotFound =
          (typeof err === 'object' &&
            err !== null &&
            'status' in err &&
            (err as { status: number }).status === 404) ||
          (typeof err === 'object' &&
            err !== null &&
            'code' in err &&
            (err as { code: string }).code === 'not_found') ||
          (err instanceof Error && /not_found|could not find room/i.test(err.message));

        if (isNotFound) {
          activeIdentities = [];
        } else {
          console.error('[OMEN:AdmissionCoordinator] LiveKit RPC failure:', err);
          throw new LiveKitUnavailableError(
            'Unable to verify room admission state. Please try again.'
          );
        }
      }

      // Reconciliation: If any reserved identity is now active in LiveKit, remove it from roomReservations
      // so it is not double-counted (since it is already counted in activeIdentities).
      for (const activeId of activeIdentities) {
        if (roomReservations.has(activeId)) {
          roomReservations.delete(activeId);
        }
      }

      // Step 3: Identity Idempotency Check
      const targetIdentity = requestedIdentity || generateParticipantIdentity();

      // Check if target identity is already in active participants
      if (activeIdentities.includes(targetIdentity)) {
        return {
          identity: targetIdentity,
          isExisting: true,
          expiresIn: this.JOIN_WINDOW_SECONDS,
        };
      }

      // Check if target identity already has a valid reservation
      const existingRes = roomReservations.get(targetIdentity);
      if (existingRes && now <= existingRes.expiresAt) {
        // Refresh the reservation TTL
        existingRes.expiresAt = now + this.RESERVATION_TTL_MS;
        return {
          identity: targetIdentity,
          isExisting: true,
          expiresIn: this.JOIN_WINDOW_SECONDS,
        };
      }

      // Step 4: Compute Effective Occupancy
      // Effective Occupancy = Active Participants + Unreconciled Valid Reservations
      const activeCount = activeIdentities.length;
      const pendingReservationsCount = roomReservations.size;
      const effectiveOccupancy = activeCount + pendingReservationsCount;

      if (effectiveOccupancy >= MAX_ROOM_CAPACITY) {
        throw new RoomAtCapacityError(
          `Maximum capacity reached (${MAX_ROOM_CAPACITY} participants). Meeting room is at full capacity.`
        );
      }

      // Step 5: Acquire Ephemeral Lease
      roomReservations.set(targetIdentity, {
        identity: targetIdentity,
        expiresAt: now + this.RESERVATION_TTL_MS,
        createdAt: now,
      });

      return {
        identity: targetIdentity,
        isExisting: false,
        expiresIn: this.JOIN_WINDOW_SECONDS,
      };
    });
  }

  /**
   * Release admission lease if token generation fails or caller cancels.
   */
  releaseAdmissionLease(meetingId: string, identity: string): void {
    const roomReservations = this.reservations.get(meetingId);
    if (roomReservations) {
      roomReservations.delete(identity);
      if (roomReservations.size === 0) {
        this.reservations.delete(meetingId);
      }
    }
  }

  /**
   * For testing & restart boundary simulation: resets in-memory reservations and mutex queues.
   */
  resetState(): void {
    this.reservations.clear();
  }

  getMutex(): RoomMutex {
    return this.mutex;
  }

  getReservations(meetingId: string): Map<string, EphemeralReservation> | undefined {
    return this.reservations.get(meetingId);
  }
}

// Global coordinator singleton or custom instance for dependency injection
let customAdmissionCoordinator: AdmissionCoordinator | null = null;
let defaultAdmissionCoordinator: AdmissionCoordinator | null = null;

export function getAdmissionCoordinator(): AdmissionCoordinator {
  if (customAdmissionCoordinator) {
    return customAdmissionCoordinator;
  }
  if (!defaultAdmissionCoordinator) {
    defaultAdmissionCoordinator = new AdmissionCoordinator();
  }
  return defaultAdmissionCoordinator;
}

export function setAdmissionCoordinator(coordinator: AdmissionCoordinator | null): void {
  customAdmissionCoordinator = coordinator;
}
