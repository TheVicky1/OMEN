import { describe, it, expect } from 'vitest';
import { matchLocalIntent, normalizeInput } from './localIntentEngine.js';

const baseCtx = {
  commandId: 'cmd-test-1',
  participants: [
    { identity: 'u1', name: 'Vicky Patel' },
    { identity: 'u2', name: 'Arjun' },
  ],
  horrorEnabled: true,
  lastSoundId: null,
};

describe('localIntentEngine', () => {
  it('gives distinct replies for Hi, Hey, and Hello variants', () => {
    const hi = matchLocalIntent('Hi OMEN', baseCtx);
    const hey = matchLocalIntent('Hey OMEN', baseCtx);
    const hello = matchLocalIntent('Hello OMEN', baseCtx);

    expect(hi?.reply).toBeTruthy();
    expect(hey?.reply).toBeTruthy();
    expect(hello?.reply).toBeTruthy();
    expect(new Set([hi?.reply, hey?.reply, hello?.reply]).size).toBe(3);
  });

  it('handles typos, elongation, and chat shorthand', () => {
    expect(normalizeInput('helooo omen')).toBe('hello omen');
    expect(normalizeInput('flikcer 3 times')).toBe('flicker 3 times');
    expect(normalizeInput('whasup')).toBe('whats up');

    const helloTypo = matchLocalIntent('hlw omen', baseCtx);
    expect(helloTypo?.reply).toContain('encrypted');

    const whatsUp = matchLocalIntent('whasup omen', baseCtx);
    expect(whatsUp?.reply).toContain('static');
  });

  it('executes multi-step commands and typos instantaneously', () => {
    const plan = matchLocalIntent('Fliker 3 times, play scream, and send gost', baseCtx);
    expect(plan).not.toBeNull();
    expect(plan?.steps).toHaveLength(3);
    expect(plan?.steps[0]).toMatchObject({
      toolName: 'trigger_visual_effect',
      args: { effect: 'flicker', count: 3, scope: 'room' },
    });
    expect(plan?.steps[1]).toMatchObject({
      toolName: 'play_sound',
      args: { soundId: 'ghost-scream', scope: 'room' },
    });
    expect(plan?.steps[2]).toMatchObject({
      toolName: 'send_reaction',
      args: { emoji: '👻' },
    });
  });

  it('supports delayed commands and targeted participants', () => {
    const delayed = matchLocalIntent('wait 3 seconds then glitch on Vicky', baseCtx);
    expect(delayed?.steps[0]).toMatchObject({
      toolName: 'trigger_visual_effect',
      args: { effect: 'glitch', scope: 'targeted', targetParticipant: 'Vicky Patel' },
      delayMs: 3000,
    });

    const missing = matchLocalIntent('glitch on Harshita', baseCtx);
    expect(missing?.needsClarification).toBe(true);
    expect(missing?.steps).toHaveLength(0);
  });

  it('handles direct single-action prompts and typos (darkness, candle, ghost, sounds)', () => {
    expect(matchLocalIntent('OMEN, flicker the screen', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'trigger_visual_effect',
      args: { effect: 'flicker', scope: 'room' },
    });
    expect(matchLocalIntent('OMEN, put darkness', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'trigger_visual_effect',
      args: { effect: 'dark_atmosphere', scope: 'room' },
    });
    expect(matchLocalIntent('OMEN, bring the candle', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'send_reaction',
      args: { emoji: '🕯️' },
    });
    expect(matchLocalIntent('OMEN, summon the ghost', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'send_reaction',
      args: { emoji: '👻' },
    });
    expect(matchLocalIntent('OMEN, play a sound', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'play_random_sound',
      args: { scope: 'room', avoidRepeat: true },
    });
    expect(matchLocalIntent('OMEN, play horror sound', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'play_random_sound',
      args: { scope: 'room', avoidRepeat: true },
    });
    expect(matchLocalIntent('OMEN, play dorr sound', baseCtx)?.steps[0]).toMatchObject({
      toolName: 'play_sound',
      args: { soundId: 'creaking-door', scope: 'room' },
    });
  });

  it('returns null for open-ended questions so Gemini handles them', () => {
    expect(matchLocalIntent('Write a short poem about fog over the ocean', baseCtx)).toBeNull();
    expect(matchLocalIntent('Explain how WebRTC ICE candidates work', baseCtx)).toBeNull();
  });
});

