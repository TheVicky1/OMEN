import { describe, it, expect, beforeAll } from 'vitest';
import { TokenVerifier } from 'livekit-server-sdk';
import { createMeetingToken } from '../src/services/tokenService';

describe('Offline LiveKit Token Claims, Signature & Permissions Verification', () => {
  const meetingId = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
  const participantName = 'Vicky Patel';
  const testApiKey = 'devkey_test_123';
  const testApiSecret = 'secret_test_minimum_32_characters_long';

  beforeAll(() => {
    process.env.LIVEKIT_URL = 'wss://offline-test.livekit.cloud';
    process.env.LIVEKIT_API_KEY = testApiKey;
    process.env.LIVEKIT_API_SECRET = testApiSecret;
    process.env.TOKEN_TTL_SECONDS = '7200';
  });

  it('UT-CLAIM-SIG: cryptographically verifies token signature offline with TokenVerifier', async () => {
    const result = await createMeetingToken(meetingId, participantName);

    // 1. Verify valid signature using the genuine secret
    const verifier = new TokenVerifier(testApiKey, testApiSecret);
    const verifiedClaims = await verifier.verify(result.token);

    expect(verifiedClaims).toBeDefined();
    expect(verifiedClaims.iss).toBe(testApiKey);
    expect(verifiedClaims.sub).toBe(result.identity);

    // 2. Verify invalid secret rejects signature
    const invalidVerifier = new TokenVerifier(testApiKey, 'wrong_secret_12345678901234567890');
    await expect(invalidVerifier.verify(result.token)).rejects.toThrow(/signature/i);

    // 3. Verify tampered token payload rejects signature
    const [header, payload, sig] = result.token.split('.');
    const tamperedPayload = Buffer.from(JSON.stringify({ sub: 'tampered-user' })).toString('base64url');
    const tamperedToken = `${header}.${tamperedPayload}.${sig}`;
    await expect(verifier.verify(tamperedToken)).rejects.toThrow();
  });

  it('UT-CLAIM-PERMS: decodes real offline JWT and asserts all claims and explicit permissions including publishing sources', async () => {
    const result = await createMeetingToken(meetingId, participantName);

    expect(result.token).toBeDefined();
    expect(result.room).toBe(meetingId);
    expect(result.expiresIn).toBe(60); // 60s Join Window coupled to reservation TTL

    // Decode JWT payload
    const parts = result.token.split('.');
    expect(parts.length).toBe(3);

    const payloadRaw = Buffer.from(parts[1]!, 'base64url').toString('utf8');
    const payload = JSON.parse(payloadRaw);

    // UT-CLAIM-01: Subject identity is a valid UUID v4 matching returned identity
    expect(payload.sub).toBe(result.identity);
    expect(payload.sub).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );

    // UT-CLAIM-02: Display name matches requested participantName
    expect(payload.name).toBe(participantName);

    // UT-CLAIM-03: Room matches requested meetingId
    expect(payload.video).toBeDefined();
    expect(payload.video.room).toBe(meetingId);

    // UT-CLAIM-04: Explicit allowed Layer 1 VideoGrant permissions
    expect(payload.video.roomJoin).toBe(true);
    expect(payload.video.canPublish).toBe(true);
    expect(payload.video.canSubscribe).toBe(true);
    expect(payload.video.canPublishData).toBe(true);

    // UT-CLAIM-05: Explicit allowed publishing sources (Camera, Microphone, Screen Share)
    expect(payload.video.canPublishSources).toBeDefined();
    expect(payload.video.canPublishSources).toEqual(['camera', 'microphone', 'screen_share']);

    // UT-CLAIM-06: Explicit disallowed admin permissions
    expect(payload.video.roomAdmin).toBeFalsy();
    expect(payload.video.roomCreate).toBeFalsy();
    expect(payload.video.roomList).toBeFalsy();
    expect(payload.video.roomRecord).toBeFalsy();
    expect(payload.video.ingressAdmin).toBeFalsy();

    // UT-CLAIM-07: Expiration calculation (LiveKit AccessToken sets exp and nbf)
    expect(payload.exp).toBeDefined();
    expect(payload.nbf).toBeDefined();
    expect(payload.exp - payload.nbf).toBe(60); // 60s Join Window coupled to reservation TTL
  });
});
