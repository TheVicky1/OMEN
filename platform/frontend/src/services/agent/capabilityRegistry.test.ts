import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { CapabilityRegistry, type AgentRuntimeContext } from './capabilityRegistry.js';

function createContext(aborted = false): AgentRuntimeContext {
  const controller = new AbortController();
  if (aborted) controller.abort();
  return {
    meetingId: 'om-en',
    localParticipantIdentity: 'user-1',
    localParticipantName: 'Vicky',
    participants: [{ identity: 'user-1', name: 'Vicky' }],
    horrorEnabled: true,
    horrorIntensity: 'full',
    prefersReducedMotion: false,
    abortSignal: controller.signal,
  };
}

describe('CapabilityRegistry', () => {
  it('registers, discovers, validates, and executes extensible capabilities', async () => {
    const registry = new CapabilityRegistry();
    const handler = vi.fn().mockResolvedValue({ ok: true, summary: 'Nightmare Mode engaged' });

    const unregister = registry.register({
      name: 'nightmare_mode',
      description: 'Activates Nightmare Mode',
      inputSchema: z.object({ level: z.number().int().min(1).max(5) }),
      jsonSchema: {
        type: 'object',
        properties: { level: { type: 'integer' } },
        required: ['level'],
      },
      riskLevel: 'medium',
      scope: 'room',
      permissions: ['room:effects'],
      execute: handler,
    });

    expect(registry.has('nightmare_mode')).toBe(true);
    expect(registry.listSummaries().map((s) => s.name)).toContain('nightmare_mode');

    const badResult = await registry.execute('nightmare_mode', { level: 99 }, createContext());
    expect(badResult.ok).toBe(false);
    expect(badResult.errorCode).toBe('INVALID_ARGUMENTS');
    expect(handler).not.toHaveBeenCalled();

    const okResult = await registry.execute('nightmare_mode', { level: 3 }, createContext());
    expect(okResult.ok).toBe(true);
    expect(okResult.summary).toBe('Nightmare Mode engaged');
    expect(handler).toHaveBeenCalledTimes(1);

    unregister();
    expect(registry.has('nightmare_mode')).toBe(false);
  });

  it('rejects unknown capabilities and aborted execution cleanly', async () => {
    const registry = new CapabilityRegistry();
    const missing = await registry.execute('nonexistent', {}, createContext());
    expect(missing.ok).toBe(false);
    expect(missing.errorCode).toBe('UNKNOWN_CAPABILITY');

    const cancelled = await registry.execute('nonexistent', {}, createContext(true));
    expect(cancelled.ok).toBe(false);
    expect(cancelled.errorCode).toBe('CANCELLED');
  });
});

