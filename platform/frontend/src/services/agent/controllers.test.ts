import { describe, it, expect, vi } from 'vitest';
import { CapabilityRegistry } from './capabilityRegistry.js';
import { registerOmenCapabilities } from './controllers.js';
import type { UseHorrorSoundsReturn } from '../../hooks/useHorrorSounds.js';

function makeContext() {
  return {
    meetingId: 'om-en',
    localParticipantIdentity: 'u1',
    localParticipantName: 'Vicky',
    participants: [
      { identity: 'u1', name: 'Vicky' },
      { identity: 'u2', name: 'Rahul' },
    ],
    horrorEnabled: true,
    horrorIntensity: 'full' as const,
    prefersReducedMotion: false,
    abortSignal: new AbortController().signal,
  };
}

describe('OMEN Platform Controllers', () => {
  it('validates participant targets, avoids repeating sounds, and triggers visual effects', async () => {
    const registry = new CapabilityRegistry();
    const triggerVisualEffect = vi.fn().mockReturnValue({ ok: true, effectId: 'fx-1' });
    const broadcastSound = vi.fn().mockResolvedValue(true);
    const stopAll = vi.fn();
    const sendReaction = vi.fn().mockResolvedValue(true);
    let lastSound: string | null = 'ghost-scream';

    registerOmenCapabilities(registry, {
      triggerVisualEffect,
      stopVisualEffectByType: vi.fn(),
      clearAllVisualEffects: vi.fn(),
      sendReaction,
      getLastSoundId: () => lastSound,
      onSoundPlayed: (id) => {
        lastSound = id;
      },
      soundBar: {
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
        unlockAudio: vi.fn(),
        previewSound: vi.fn(),
        broadcastSound,
        stopAll,
        clearError: vi.fn(),
      } as UseHorrorSoundsReturn,
    });

    const fxRes = await registry.execute(
      'trigger_visual_effect',
      { effect: 'flicker', count: 3, scope: 'local' },
      makeContext()
    );
    expect(fxRes.ok).toBe(true);
    expect(triggerVisualEffect).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'flicker', count: 3 })
    );

    const rndRes = await registry.execute('play_random_sound', { avoidRepeat: true }, makeContext());
    expect(rndRes.ok).toBe(true);
    expect(broadcastSound).toHaveBeenCalledTimes(1);
    expect(rndRes.data?.soundId).not.toBe('ghost-scream');

    const badTarget = await registry.execute(
      'send_reaction',
      { emoji: '👻', targetParticipant: 'UnknownPerson' },
      makeContext()
    );
    expect(badTarget.ok).toBe(false);
    expect(badTarget.errorCode).toBe('PARTICIPANT_NOT_FOUND');

    const goodTarget = await registry.execute(
      'send_reaction',
      { emoji: '👻', targetParticipant: 'Rahul' },
      makeContext()
    );
    expect(goodTarget.ok).toBe(true);
    expect(sendReaction).toHaveBeenCalledWith('👻');
  });
});

