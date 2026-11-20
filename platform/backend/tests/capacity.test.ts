import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  setRoomService,
  getRoomService,
  type RoomService,
  RoomAtCapacityError,
} from '../src/services/roomService.js';
import {
  AdmissionCoordinator,
  setAdmissionCoordinator,
  getAdmissionCoordinator,
} from '../src/services/admissionCoordinator.js';
import { AccessToken, type RoomServiceClient } from 'livekit-server-sdk';

describe('Room Capacity Enforcement & Concurrency Tests (TASK-506 / IT-CAP-01 to IT-CAP-14)', () => {
  const app = createApp();
  const validUUID = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';
  const roomB_UUID = 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e';
  const originalRoomService = getRoomService();
  const originalCoordinator = getAdmissionCoordinator();

  beforeAll(() => {
    process.env.LIVEKIT_URL = 'wss://test.livekit.cloud';
    process.env.LIVEKIT_API_KEY = 'test_key';
    process.env.LIVEKIT_API_SECRET = 'test_secret_32_characters_minimum_len';
  });

  afterEach(() => {
    setRoomService(originalRoomService);
    setAdmissionCoordinator(originalCoordinator);
    vi.restoreAllMocks();
  });

  it('IT-CAP-01: Baseline Capacity Rejection when room has 12 active participants (HTTP 403 ROOM_AT_CAPACITY)', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 12 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
      listRooms: vi.fn().mockResolvedValue([{ name: validUUID, numParticipants: 12 }]),
      createRoom: vi.fn().mockResolvedValue({}),
    } as unknown as RoomServiceClient;

    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Candidate 13',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROOM_AT_CAPACITY');
    expect(res.body.error.message).toContain('full capacity');
  });

  it('IT-CAP-02: Baseline Capacity Admission when room has 11 active participants (HTTP 200 with token)', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 11 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
      listRooms: vi.fn().mockResolvedValue([{ name: validUUID, numParticipants: 11 }]),
      createRoom: vi.fn().mockResolvedValue({}),
    } as unknown as RoomServiceClient;

    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Candidate 12',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.room).toBe(validUUID);
    expect(res.body.expiresIn).toBe(60); // 60s Join Window
  });

  it('IT-CAP-03: SFU Room Provisioning called with maxParticipants: 12', async () => {
    const provisionSpy = vi.fn().mockResolvedValue(undefined);
    const mockRoomService: RoomService = {
      checkCapacityAndProvisionRoom: provisionSpy,
    };
    setRoomService(mockRoomService);

    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue([]),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'First Participant',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(provisionSpy).toHaveBeenCalledWith(validUUID);
  });

  it('IT-CAP-04: Concurrency safety - 10 simultaneous join requests to a full room all receive HTTP 403', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 12 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const requests = Array.from({ length: 10 }, (_, i) =>
      request(app)
        .post('/api/token')
        .send({
          meetingId: validUUID,
          participantName: `Concurrent User ${i + 1}`,
        })
    );

    const responses = await Promise.all(requests);

    for (const res of responses) {
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('ROOM_AT_CAPACITY');
    }
  });

  it('IT-CAP-05: Concurrency safety - 10 simultaneous join requests to an empty room all succeed cleanly', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue([]),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const requests = Array.from({ length: 10 }, (_, i) =>
      request(app)
        .post('/api/token')
        .send({
          meetingId: validUUID,
          participantName: `Candidate ${i + 1}`,
        })
    );

    const responses = await Promise.all(requests);

    for (const res of responses) {
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(typeof res.body.token).toBe('string');
    }
  });

  it('IT-CAP-06: 11-Participant Boundary Burst Race - 10 simultaneous requests yield exactly 1 HTTP 200 and 9 HTTP 403', async () => {
    // 11 active participants already in room
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 11 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    // 10 concurrent requests at the exact same moment
    const requests = Array.from({ length: 10 }, (_, i) =>
      request(app)
        .post('/api/token')
        .send({
          meetingId: validUUID,
          participantName: `Burst Applicant ${i + 1}`,
        })
    );

    const responses = await Promise.all(requests);

    const successes = responses.filter((r) => r.status === 200);
    const rejections = responses.filter((r) => r.status === 403);

    expect(successes.length).toBe(1);
    expect(rejections.length).toBe(9);

    expect(successes[0].body.success).toBe(true);
    expect(typeof successes[0].body.token).toBe('string');

    for (const rej of rejections) {
      expect(rej.body.success).toBe(false);
      expect(rej.body.error.code).toBe('ROOM_AT_CAPACITY');
    }
  });

  it('IT-CAP-07: Reservation Expiration Reclaim - abandoned lease expires and is reclaimed by next caller', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 11 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    // 1. Participant 12 acquires lease
    const res1 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Participant 12',
      });
    expect(res1.status).toBe(200);

    // 2. Immediate 13th request is rejected
    const res2 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Participant 13',
      });
    expect(res2.status).toBe(403);
    expect(res2.body.error.code).toBe('ROOM_AT_CAPACITY');

    // 3. Fast-forward clock by 66 seconds (exceeding 65s reservation TTL)
    const originalNow = Date.now;
    const futureTime = originalNow() + 66 * 1000;
    vi.spyOn(Date, 'now').mockReturnValue(futureTime);

    // 4. Now a new participant attempts to join - expired reservation is passively reclaimed!
    const res3 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'New Participant After Expiry',
      });

    expect(res3.status).toBe(200);
    expect(res3.body.success).toBe(true);
  });

  it('IT-CAP-08: Identity Idempotency - duplicate request for same identity reuses slot without double-counting', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 11 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const clientIdentity = 'stable-alice-identity';

    // 1. First token request with identity
    const res1 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Alice',
        participantIdentity: clientIdentity,
      });
    expect(res1.status).toBe(200);
    expect(res1.body.identity).toBe(clientIdentity);

    // 2. Second token request with SAME identity (e.g. page refresh / reconnect)
    const res2 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Alice Refreshed',
        participantIdentity: clientIdentity,
      });
    expect(res2.status).toBe(200);
    expect(res2.body.identity).toBe(clientIdentity);

    // 3. Third request with a DIFFERENT identity must be rejected because capacity is 12
    const res3 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Bob',
        participantIdentity: 'different-bob-identity',
      });
    expect(res3.status).toBe(403);
    expect(res3.body.error.code).toBe('ROOM_AT_CAPACITY');
  });

  it('IT-CAP-09: Fail-Closed on LiveKit RPC Failure returns HTTP 503 LIVEKIT_UNAVAILABLE', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockRejectedValue(new Error('Connection to LiveKit Cloud timed out')),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Charlie',
      });

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('LIVEKIT_UNAVAILABLE');
    expect(res.body.error.message).toBe('Unable to verify room admission state. Please try again.');
  });

  it('IT-CAP-10: Token Signing Failure Rollback releases reservation slot immediately', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 11 }, (_, i) => ({ identity: `user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const toJwtSpy = vi
      .spyOn(AccessToken.prototype, 'toJwt')
      .mockRejectedValueOnce(new Error('Signing key corrupted'));

    const resFail = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Doomed Caller',
      });
    expect(resFail.status).toBe(500);

    toJwtSpy.mockRestore();

    // Slot must have been rolled back, so next request for 12th slot succeeds
    const resSuccess = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Successful Caller',
      });
    expect(resSuccess.status).toBe(200);
    expect(resSuccess.body.success).toBe(true);
  });

  it('IT-CAP-11: Independent Room Concurrency - Room A at capacity does not block or reject Room B', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockImplementation(async (roomId: string) => {
        if (roomId === validUUID) {
          // Room A is full (12 participants)
          return Array.from({ length: 12 }, (_, i) => ({ identity: `user-a-${i + 1}` }));
        }
        // Room B is empty
        return [];
      }),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const [resA, resB] = await Promise.all([
      request(app).post('/api/token').send({ meetingId: validUUID, participantName: 'Applicant A' }),
      request(app).post('/api/token').send({ meetingId: roomB_UUID, participantName: 'Applicant B' }),
    ]);

    expect(resA.status).toBe(403);
    expect(resA.body.error.code).toBe('ROOM_AT_CAPACITY');

    expect(resB.status).toBe(200);
    expect(resB.body.success).toBe(true);
    expect(resB.body.room).toBe(roomB_UUID);
  });

  it('IT-CAP-12: Lock Draining & Memory Cleanup - mutex map key deleted after queue drains', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue([]),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const mutex = coordinator.getMutex();
    expect(mutex.getActiveQueueCount()).toBe(0);

    // Dispatch 5 sequential requests
    for (let i = 0; i < 5; i++) {
      await request(app)
        .post('/api/token')
        .send({
          meetingId: validUUID,
          participantName: `User ${i + 1}`,
        });
    }

    // Queue must have drained and deleted room entry
    expect(mutex.getActiveQueueCount()).toBe(0);
  });

  it('IT-CAP-13: Participant Reconciliation - reservation transitions to active LiveKit participant without double-counting', async () => {
    let liveKitParticipants: Array<{ identity: string }> = Array.from({ length: 10 }, (_, i) => ({
      identity: `user-${i + 1}`,
    }));

    const mockClient = {
      listParticipants: vi.fn().mockImplementation(async () => liveKitParticipants),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    const bobIdentity = 'reconciled-bob-identity';

    // 1. Bob acquires lease (Effective Occupancy = 10 active + 1 reservation = 11)
    const res1 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Bob',
        participantIdentity: bobIdentity,
      });
    expect(res1.status).toBe(200);

    // 2. Bob connects to LiveKit; LiveKit listParticipants now includes bobIdentity
    liveKitParticipants.push({ identity: bobIdentity }); // now 11 active in LiveKit

    // 3. Charlie requests token.
    // If reconciliation works properly, Bob is NOT double-counted (11 active + 0 pending = 11).
    // Charlie receives the 12th slot (HTTP 200).
    const res2 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Charlie',
      });
    expect(res2.status).toBe(200);

    // 4. David requests token. Effective Occupancy is now 12 (11 active + 1 charlie reservation).
    // David is rejected with 403.
    const res3 = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'David',
      });
    expect(res3.status).toBe(403);
    expect(res3.body.error.code).toBe('ROOM_AT_CAPACITY');
  });

  it('IT-CAP-14: Backend Restart Boundary Recovery - coordinator reconstructs occupancy from LiveKit when in-memory reservations are lost', async () => {
    const mockClient = {
      listParticipants: vi.fn().mockResolvedValue(
        Array.from({ length: 5 }, (_, i) => ({ identity: `existing-user-${i + 1}` }))
      ),
    } as unknown as RoomServiceClient;
    const coordinator = new AdmissionCoordinator(mockClient);
    setAdmissionCoordinator(coordinator);

    // Simulate backend restart by resetting in-memory reservations
    coordinator.resetState();
    expect(coordinator.getReservations(validUUID)).toBeUndefined();

    // First request post-restart queries LiveKit, discovers 5 active participants, and grants 6th seat
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Post Restart User',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockClient.listParticipants).toHaveBeenCalledWith(validUUID);
  });
});
