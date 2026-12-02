import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOmenAgent } from './useOmenAgent.js';
import * as api from '../services/api.js';
import type { UseHorrorSoundsReturn } from './useHorrorSounds.js';

describe('useOmenAgent Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  function makeSoundBar(): UseHorrorSoundsReturn {
    return {
      activeSounds: [],
      autoplayBlocked: false,
      unavailableSoundIds: [],
      masterVolume: 0.8,
      muted: false,
      canBroadcast: true,
      isCooldownActive: false,
      lastError: null,
      lastAnnouncement: '',
      setMasterVolume: vi.fn(),
      toggleMute: vi.fn(),
      unlockAudio: vi.fn().mockResolvedValue(true),
      previewSound: vi.fn().mockResolvedValue(true),
      broadcastSound: vi.fn().mockResolvedValue(true),
      stopAll: vi.fn(),
      clearError: vi.fn(),
    };
  }

  it('enforces dormant -> summon -> plan & execute -> deactivate cleanup lifecycle', async () => {
    const triggerVisualEffect = vi.fn().mockReturnValue({ ok: true, effectId: 'fx-1' });
    const clearAllVisualEffects = vi.fn();
    const soundBar = makeSoundBar();
    const sendReaction = vi.fn().mockResolvedValue(true);

    const requestSpy = vi.spyOn(api, 'requestAgentPlan').mockResolvedValue({
      success: true,
      plan: {
        commandId: 'cmd-1',
        reply: 'Let there be darkness.',
        needsClarification: false,
        requiresConfirmation: false,
        model: 'gemini-4-hydrogen',
        steps: [
          {
            stepId: 's1',
            toolName: 'trigger_visual_effect',
            args: { effect: 'flicker', count: 3, scope: 'local' },
          },
          {
            stepId: 's2',
            toolName: 'play_sound',
            args: { soundId: 'ghost-scream', scope: 'room' },
          },
          {
            stepId: 's3',
            toolName: 'send_reaction',
            args: { emoji: '👻' },
          },
        ],
      },
    });

    const { result } = renderHook(() =>
      useOmenAgent({
        room: null,
        meetingId: 'om-en',
        roomToken: 'jwt-token',
        localParticipantIdentity: 'u1',
        localParticipantName: 'Vicky',
        participants: [{ identity: 'u1', name: 'Vicky' }],
        horrorEnabled: true,
        horrorIntensity: 'full',
        prefersReducedMotion: false,
        activeVisualEffects: [],
        triggerVisualEffect,
        stopVisualEffectByType: vi.fn(),
        clearAllVisualEffects,
        soundBar,
        sendReaction,
      })
    );

    expect(result.current.agentState).toBe('dormant');

    // Ordinary message while dormant is NOT handled by OMEN
    let res = await act(async () => result.current.handleChatSubmit('Anyone tried OMEN?'));
    expect(res.handledByAgent).toBe(false);
    expect(requestSpy).not.toHaveBeenCalled();

    // Summon OMEN
    res = await act(async () => result.current.handleChatSubmit('OMEN, summon.'));
    expect(res.handledByAgent).toBe(true);
    expect(result.current.agentState).toBe('active');

    // Execute natural language command
    res = await act(async () =>
      result.current.handleChatSubmit('Flicker 3 times, play scream, and send ghost')
    );
    expect(res.handledByAgent).toBe(true);
    expect(res.ok).toBe(true);
    expect(triggerVisualEffect).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'flicker', count: 3 })
    );
    expect(soundBar.broadcastSound).toHaveBeenCalledWith('ghost-scream');
    expect(sendReaction).toHaveBeenCalledWith('👻');

    // Dismiss OMEN
    res = await act(async () => result.current.handleChatSubmit('OMEN, bye bye'));
    expect(res.handledByAgent).toBe(true);
    expect(result.current.agentState).toBe('dormant');
    expect(clearAllVisualEffects).toHaveBeenCalled();
    expect(soundBar.stopAll).toHaveBeenCalled();
  });
});

