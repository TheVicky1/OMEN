import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('Token Endpoint Rate Limiting (5 req/min)', () => {
  const app = createApp();
  const validUUID = 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e';

  beforeAll(() => {
    process.env.RATE_LIMIT_MAX = '5';
    process.env.LIVEKIT_URL = 'wss://test.livekit.cloud';
    process.env.LIVEKIT_API_KEY = 'test_key';
    process.env.LIVEKIT_API_SECRET = 'test_secret_32_characters_minimum_len';
  });

  it('IT-RL: allows 5 requests and blocks the 6th with HTTP 429', async () => {
    // Send 5 requests (within limit)
    for (let i = 0; i < 5; i++) {
      const res = await request(app)
        .post('/api/token')
        .send({ meetingId: validUUID, participantName: `User-${i}` });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    }

    // 6th request must trigger rate limit
    const blockedRes = await request(app)
      .post('/api/token')
      .send({ meetingId: validUUID, participantName: 'User-6' });

    expect(blockedRes.status).toBe(429);
    expect(blockedRes.body.success).toBe(false);
    expect(blockedRes.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });
});
