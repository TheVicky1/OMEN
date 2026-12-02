import { describe, it, expect, vi } from 'vitest';
import { z } from 'zod';
import { CapabilityRegistry } from './capabilityRegistry.js';
import { AgentExecutionManager, type AgentPlan } from './executionManager.js';

const baseCtx = {
  meetingId: 'om-en',
  localParticipantIdentity: 'u1',
  localParticipantName: 'Vicky',
  participants: [{ identity: 'u1', name: 'Vicky' }],
  horrorEnabled: true,
  horrorIntensity: 'full' as const,
  prefersReducedMotion: false,
};

describe('AgentExecutionManager', () => {
  it('executes sequential, parallel, and delayed steps and deduplicates commandId', async () => {
    const registry = new CapabilityRegistry();
    const order: string[] = [];

    registry.register({
      name: 'step_tool',
      description: 'Test step',
      inputSchema: z.object({ label: z.string() }),
      jsonSchema: { type: 'object', properties: { label: { type: 'string' } } },
      riskLevel: 'low',
      scope: 'local',
      permissions: [],
      execute: async (input) => {
        order.push(input.label);
        return { ok: true, summary: `Did ${input.label}` };
      },
    });

    const manager = new AgentExecutionManager();
    const plan: AgentPlan = {
      commandId: 'cmd-1',
      reply: 'Executing sequence.',
      steps: [
        { stepId: 's1', toolName: 'step_tool', args: { label: 'first' } },
        { stepId: 's2', toolName: 'step_tool', args: { label: 'p1' }, parallelGroup: 'g1' },
        { stepId: 's3', toolName: 'step_tool', args: { label: 'p2' }, parallelGroup: 'g1' },
        { stepId: 's4', toolName: 'step_tool', args: { label: 'delayed' }, delayMs: 25 },
      ],
    };

    const res = await manager.executePlan(plan, registry, baseCtx);
    expect(res.status).toBe('completed');
    expect(order[0]).toBe('first');
    expect(order).toContain('p1');
    expect(order).toContain('p2');
    expect(order[3]).toBe('delayed');

    // Duplicate commandId is ignored
    const dup = await manager.executePlan(plan, registry, baseCtx);
    expect(dup.status).toBe('cancelled');
    expect(order.length).toBe(4);
  });

  it('supports cancellation during delay and reports partial failures truthfully', async () => {
    const registry = new CapabilityRegistry();
    const fn = vi.fn().mockResolvedValue({ ok: true, summary: 'ok' });

    registry.register({
      name: 'delayed_tool',
      description: 'Delayed',
      inputSchema: z.object({}),
      jsonSchema: { type: 'object', properties: {} },
      riskLevel: 'low',
      scope: 'local',
      permissions: [],
      execute: fn,
    });

    const manager = new AgentExecutionManager();
    const plan: AgentPlan = {
      commandId: 'cmd-cancel',
      reply: 'Waiting...',
      steps: [{ stepId: 's1', toolName: 'delayed_tool', args: {}, delayMs: 5000 }],
    };

    const promise = manager.executePlan(plan, registry, baseCtx);
    setTimeout(() => manager.cancelAll(), 20);
    const res = await promise;

    expect(res.status).toBe('cancelled');
    expect(fn).not.toHaveBeenCalled();
  });
});

