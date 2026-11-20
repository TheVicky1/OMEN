import { describe, it, expect, vi, beforeEach } from 'vitest';
import { checkHealth, requestMeetingToken, ApiError } from './api';

describe('Frontend API Client Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('UT-FE-01: executes checkHealth and returns valid data on HTTP 200', async () => {
    const mockHealth = { status: 'ok', timestamp: '2026-11-20T16:00:00.000Z', version: '0.1.0' };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockHealth,
    } as Response);

    const data = await checkHealth();
    expect(data.status).toBe('ok');
    expect(data.version).toBe('0.1.0');
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/health', expect.any(Object));
  });

  it('UT-FE-02: executes requestMeetingToken and returns token response on HTTP 200', async () => {
    const mockToken = {
      success: true,
      token: 'jwt.token.string',
      identity: '6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b',
      room: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
      expiresIn: 7200,
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => mockToken,
    } as Response);

    const result = await requestMeetingToken('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'Vicky');
    expect(result.success).toBe(true);
    expect(result.token).toBe('jwt.token.string');
    expect(result.room).toBe('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d');
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/token', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        meetingId: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
        participantName: 'Vicky',
      }),
    }));
  });

  it('UT-FE-03: throws ApiError on HTTP 400 validation error', async () => {
    const mockError = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request parameters',
        details: [{ field: 'meetingId', message: 'meetingId must be a valid UUID v4' }],
      },
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => mockError,
    } as Response);

    await expect(
      requestMeetingToken('not-a-uuid', 'Vicky')
    ).rejects.toThrowError(ApiError);
  });

  it('UT-FE-04: throws ApiError with RATE_LIMIT_EXCEEDED on HTTP 429', async () => {
    const mockError = {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many token requests. Please wait a moment.',
      },
    };

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: async () => mockError,
    } as Response);

    try {
      await requestMeetingToken('a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d', 'Vicky');
      expect.unreachable('Should have thrown ApiError');
    } catch (err) {
      expect(err).toBeInstanceOf(ApiError);
      const apiErr = err as ApiError;
      expect(apiErr.status).toBe(429);
      expect(apiErr.code).toBe('RATE_LIMIT_EXCEEDED');
    }
  });

  it('UT-FE-05: handles network failures gracefully by propagating network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(
      checkHealth()
    ).rejects.toThrow('Failed to fetch');
  });
});
