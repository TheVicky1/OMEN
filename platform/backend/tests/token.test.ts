import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app';

describe('Token Endpoint Integration Test (POST /api/token)', () => {
  const app = createApp();
  const validUUID = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';

  beforeAll(() => {
    process.env.LIVEKIT_URL = 'wss://test.livekit.cloud';
    process.env.LIVEKIT_API_KEY = 'test_key';
    process.env.LIVEKIT_API_SECRET = 'test_secret_32_characters_minimum_len';
  });

  it('IT-TOK-01: returns HTTP 200 with token and identity on valid UUID meetingId', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Vicky',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.room).toBe(validUUID);
    expect(res.body.identity).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(res.body.expiresIn).toBe(60); // 60s Join Window coupled to reservation TTL
    expect(res.body.wsUrl).toBe('wss://test.livekit.cloud');
  });

  it('IT-TOK-02: returns HTTP 400 when meetingId is not a UUID v4', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: 'not-a-valid-uuid',
        participantName: 'Vicky',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].message).toContain('valid UUID v4');
  });

  it('IT-TOK-03: returns HTTP 400 when participantName is empty or whitespace', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: '   ',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('IT-TOK-04: returns HTTP 400 when participantName exceeds 32 characters', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'A'.repeat(33),
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details[0].message).toContain('32 characters');
  });

  it('IT-TOK-05: returns HTTP 400 when unexpected extra keys are sent (strict schema)', async () => {
    const res = await request(app)
      .post('/api/token')
      .send({
        meetingId: validUUID,
        participantName: 'Vicky',
        isAdmin: true,
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('IT-TOK-06: returns HTTP 400 on malformed JSON body', async () => {
    const res = await request(app)
      .post('/api/token')
      .set('Content-Type', 'application/json')
      .send('{"meetingId": "invalid json');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });
});
