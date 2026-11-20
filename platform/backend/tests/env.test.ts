import { describe, it, expect } from 'vitest';
import { envSchema, validateEnv } from '../src/config/env';

describe('Environment Configuration Validation', () => {
  const validEnv = {
    PORT: '3001',
    NODE_ENV: 'test',
    FRONTEND_URL: 'http://localhost:5173',
    LIVEKIT_URL: 'wss://test.livekit.cloud',
    LIVEKIT_API_KEY: 'test_key_123',
    LIVEKIT_API_SECRET: 'test_secret_abc123456789012345678',
    TOKEN_TTL_SECONDS: '7200',
  };

  it('UT-ENV-01: parses valid environment variables successfully', () => {
    const parsed = validateEnv(validEnv);
    expect(parsed.PORT).toBe(3001);
    expect(parsed.NODE_ENV).toBe('test');
    expect(parsed.LIVEKIT_URL).toBe('wss://test.livekit.cloud');
    expect(parsed.LIVEKIT_API_KEY).toBe('test_key_123');
    expect(parsed.LIVEKIT_API_SECRET).toBe('test_secret_abc123456789012345678');
    expect(parsed.TOKEN_TTL_SECONDS).toBe(7200);
  });

  it('UT-ENV-02: throws error when LIVEKIT_API_SECRET is missing', () => {
    const invalidEnv = { ...validEnv, LIVEKIT_API_SECRET: undefined };
    expect(() => validateEnv(invalidEnv as unknown as Record<string, unknown>)).toThrow(
      'Invalid environment configuration'
    );
  });

  it('UT-ENV-03: rejects LIVEKIT_URL with invalid protocol', () => {
    const invalidEnv = { ...validEnv, LIVEKIT_URL: 'http://localhost:7880' };
    const result = envSchema.safeParse(invalidEnv);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0]?.message).toContain('must start with ws:// or wss://');
    }
  });

  it('UT-ENV-04: applies default values for PORT and TOKEN_TTL_SECONDS', () => {
    const minimalEnv = {
      LIVEKIT_URL: 'wss://test.livekit.cloud',
      LIVEKIT_API_KEY: 'test_key',
      LIVEKIT_API_SECRET: 'test_secret',
    };
    const parsed = validateEnv(minimalEnv);
    expect(parsed.PORT).toBe(3001);
    expect(parsed.TOKEN_TTL_SECONDS).toBe(7200);
    expect(parsed.NODE_ENV).toBe('development');
  });
});
