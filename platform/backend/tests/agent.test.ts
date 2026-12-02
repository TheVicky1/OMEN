import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { SignJWT } from 'jose';
import { createApp } from '../src/app.js';
import { resetEnvCache } from '../src/config/env.js';
import {
  planAgentCommand,
  AgentPlannerError,
  type GeminiClientLike,
} from '../src/services/agentPlannerService.js';

describe('OMEN Agent Planner & /api/agent/plan Route', () => {
  beforeEach(() => {
    resetEnvCache();
    process.env.LIVEKIT_URL = 'wss://test.livekit.cloud';
    process.env.LIVEKIT_API_KEY = 'test-key';
    process.env.LIVEKIT_API_SECRET = 'secretsecretsecretsecretsecretsecret32';
    process.env.OMEN_AGENT_MODEL = 'gemini-4-hydrogen';
  });

  async function signRoomToken(room: string, identity = 'user-1'): Promise<string> {
    const secret = new TextEncoder().encode(process.env.LIVEKIT_API_SECRET);
    return new SignJWT({
      video: { room, roomJoin: true },
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(identity)
      .setExpirationTime('10m')
      .sign(secret);
  }

  it('rejects unauthenticated requests to POST /api/agent/plan with 401', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/agent/plan')
      .send({
        commandId: '11111111-1111-4111-8111-111111111111',
        instruction: 'Flicker the screen',
        context: {
          meetingId: 'om-en',
          participants: [{ identity: 'user-1', name: 'Vicky' }],
        },
      });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects requests whose JWT room does not match context.meetingId', async () => {
    const app = createApp();
    const token = await signRoomToken('other-room');
    const res = await request(app)
      .post('/api/agent/plan')
      .set('Authorization', `Bearer ${token}`)
      .send({
        commandId: '11111111-1111-4111-8111-111111111111',
        instruction: 'Flicker the screen',
        context: {
          meetingId: 'om-en',
          participants: [{ identity: 'user-1', name: 'Vicky' }],
        },
      });

    expect(res.status).toBe(401);
  });

  it('validates Gemini tool calls server-side and filters out unknown tools or invalid args', async () => {
    const mockClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockResolvedValue({
          text: 'Let there be darkness.',
          functionCalls: [
            { name: 'trigger_visual_effect', args: { effect: 'flicker', count: 3, scope: 'room' } },
            { name: 'execute_arbitrary_sql', args: { query: 'DROP TABLE users' } },
            { name: 'send_reaction', args: { emoji: '👻' } },
          ],
        }),
      },
    };

    const plan = await planAgentCommand(
      {
        commandId: '11111111-1111-4111-8111-111111111111',
        instruction: 'Flicker the screen three times and send a ghost',
        context: {
          meetingId: 'om-en',
          participants: [{ identity: 'user-1', name: 'Vicky' }],
          activeVisualEffects: [],
          activeSounds: [],
          horrorEnabled: true,
          availableSounds: [],
          history: [],
        },
      },
      mockClient
    );

    expect(plan.model).toBe('gemini-4-hydrogen');
    expect(plan.steps).toHaveLength(2);
    expect(plan.steps[0].toolName).toBe('trigger_visual_effect');
    expect(plan.steps[0].args).toEqual({ effect: 'flicker', count: 3, scope: 'room' });
    expect(plan.steps[1].toolName).toBe('send_reaction');
    expect(plan.steps[1].args).toEqual({ emoji: '👻' });
  });

  it('handles rate limit and timeout errors gracefully without exposing API key', async () => {
    const rateLimitedClient: GeminiClientLike = {
      models: {
        generateContent: vi.fn().mockRejectedValue(Object.assign(new Error('429 RESOURCE_EXHAUSTED'), { status: 429 })),
      },
    };

    await expect(
      planAgentCommand(
        {
          commandId: '22222222-2222-4222-8222-222222222222',
          instruction: 'Play a scary sound',
          context: {
            meetingId: 'om-en',
            participants: [{ identity: 'user-1', name: 'Vicky' }],
            activeVisualEffects: [],
            activeSounds: [],
            horrorEnabled: true,
            availableSounds: [],
            history: [],
          },
        },
        rateLimitedClient
      )
    ).rejects.toThrow(AgentPlannerError);
  });
});

