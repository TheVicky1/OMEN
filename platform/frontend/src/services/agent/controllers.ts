import { z } from 'zod';
import { CapabilityRegistry } from './capabilityRegistry.js';
import { HORROR_SOUND_MANIFEST, getSoundById } from '../horrorSoundManifest.js';
import {
  ALLOWED_EMOJIS,
  HORROR_REACTION_META,
  type AllowedEmoji,
} from '../collaborationProtocol.js';
import type {
  TriggerVisualEffectOptions,
  VisualEffectType,
} from '../../hooks/useVisualEffects.js';
import type { UseHorrorSoundsReturn } from '../../hooks/useHorrorSounds.js';

export interface PlatformControllerAdapters {
  triggerVisualEffect: (opts: TriggerVisualEffectOptions) => {
    ok: boolean;
    reason?: string;
    effectId?: string;
  };
  stopVisualEffectByType: (type: VisualEffectType) => void;
  clearAllVisualEffects: () => void;
  broadcastVisualEffect?: (opts: TriggerVisualEffectOptions & { action: 'trigger' | 'stop'; targetParticipantIdentity?: string }) => Promise<boolean>;
  soundBar?: UseHorrorSoundsReturn;
  sendReaction?: (emoji: AllowedEmoji) => Promise<boolean | void>;
  onReactionSent?: (emoji: AllowedEmoji) => void;
  onSoundPlayed?: (soundId: string) => void;
  getLastSoundId?: () => string | null;
}

const VISUAL_TYPES = [
  'flicker',
  'flash',
  'dark_atmosphere',
  'glitch',
  'vignette_pulse',
] as const;

export function registerOmenCapabilities(
  registry: CapabilityRegistry,
  adapters: PlatformControllerAdapters
): void {
  // 1. Visual Effects Controller
  registry.register({
    name: 'trigger_visual_effect',
    description:
      'Triggers a visual horror effect (flicker, flash, dark_atmosphere, glitch, vignette_pulse) locally or room-wide.',
    inputSchema: z.object({
      effect: z.enum(VISUAL_TYPES),
      scope: z.enum(['local', 'room', 'targeted']).default('local'),
      count: z.number().int().min(1).max(8).optional(),
      durationMs: z.number().int().min(400).max(30000).optional(),
      intensity: z.enum(['full', 'reduced']).optional(),
      targetParticipant: z.string().trim().min(1).optional(),
    }),
    jsonSchema: {
      type: 'object',
      properties: {
        effect: { type: 'string', enum: [...VISUAL_TYPES] },
        scope: { type: 'string', enum: ['local', 'room', 'targeted'] },
        count: { type: 'integer', minimum: 1, maximum: 8 },
        durationMs: { type: 'integer', minimum: 400, maximum: 30000 },
        intensity: { type: 'string', enum: ['full', 'reduced'] },
        targetParticipant: { type: 'string' },
      },
      required: ['effect'],
    },
    riskLevel: 'medium',
    scope: 'room',
    permissions: ['room:visual_effects'],
    execute: async (input, ctx) => {
      if (input.scope === 'targeted') {
        const target = ctx.participants.find(
          (p) =>
            p.identity === input.targetParticipant ||
            p.name.toLowerCase() === input.targetParticipant?.toLowerCase()
        );
        if (!target) {
          return {
            ok: false,
            summary: `Participant "${input.targetParticipant ?? ''}" is not in this meeting.`,
            errorCode: 'PARTICIPANT_NOT_FOUND',
          };
        }
        if (target.identity === ctx.localParticipantIdentity) {
          const res = adapters.triggerVisualEffect({
            type: input.effect,
            count: input.count,
            durationMs: input.durationMs,
            intensity: input.intensity,
          });
          return res.ok
            ? { ok: true, summary: `Triggered ${input.effect} on ${target.name}'s screen.` }
            : { ok: false, summary: res.reason ?? 'Effect blocked.', errorCode: 'EFFECT_DISABLED' };
        }
        if (!adapters.broadcastVisualEffect) {
          return { ok: false, summary: 'Room transport unavailable.', errorCode: 'TRANSPORT_UNAVAILABLE' };
        }
        const sent = await adapters.broadcastVisualEffect({
          action: 'trigger',
          type: input.effect,
          count: input.count,
          durationMs: input.durationMs,
          intensity: input.intensity,
          targetParticipantIdentity: target.identity,
        });
        return sent
          ? { ok: true, summary: `Sent ${input.effect} to ${target.name}.` }
          : { ok: false, summary: `Failed to send ${input.effect} to ${target.name}.`, errorCode: 'BROADCAST_FAILED' };
      }

      const localRes = adapters.triggerVisualEffect({
        type: input.effect,
        count: input.count,
        durationMs: input.durationMs,
        intensity: input.intensity,
      });

      if (input.scope === 'room' && adapters.broadcastVisualEffect) {
        const sent = await adapters.broadcastVisualEffect({
          action: 'trigger',
          type: input.effect,
          count: input.count,
          durationMs: input.durationMs,
          intensity: input.intensity,
        });
        if (!sent && !localRes.ok) {
          return {
            ok: false,
            summary: localRes.reason ?? 'Failed to trigger room-wide visual effect.',
            errorCode: 'EFFECT_FAILED',
          };
        }
        return {
          ok: true,
          summary: `Triggered ${input.effect} across the meeting room.`,
        };
      }

      return localRes.ok
        ? { ok: true, summary: `Triggered ${input.effect} effect.` }
        : { ok: false, summary: localRes.reason ?? 'Visual effect disabled.', errorCode: 'EFFECT_DISABLED' };
    },
  });

  registry.register({
    name: 'stop_visual_effects',
    description: 'Stops active visual effects (all or a specific effect type).',
    inputSchema: z.object({
      effect: z.enum(VISUAL_TYPES).optional(),
      scope: z.enum(['local', 'room']).default('room'),
    }),
    jsonSchema: {
      type: 'object',
      properties: {
        effect: { type: 'string', enum: [...VISUAL_TYPES] },
        scope: { type: 'string', enum: ['local', 'room'] },
      },
    },
    riskLevel: 'low',
    scope: 'room',
    permissions: ['room:visual_effects'],
    execute: async (input) => {
      if (input.effect) {
        adapters.stopVisualEffectByType(input.effect);
        if (input.scope === 'room' && adapters.broadcastVisualEffect) {
          await adapters.broadcastVisualEffect({ action: 'stop', type: input.effect });
        }
        return { ok: true, summary: `Stopped ${input.effect} effect.` };
      }
      adapters.clearAllVisualEffects();
      if (input.scope === 'room' && adapters.broadcastVisualEffect) {
        await adapters.broadcastVisualEffect({ action: 'stop', type: 'flicker' });
      }
      return { ok: true, summary: 'Cleared all active visual effects.' };
    },
  });

  // 2. Sound Controller (Reuses existing HORROR_SOUND_MANIFEST & useHorrorSounds)
  registry.register({
    name: 'list_sounds',
    description: 'Lists all available sounds from the OMEN Horror Sound Bar catalogue.',
    inputSchema: z.object({}),
    jsonSchema: { type: 'object', properties: {} },
    riskLevel: 'low',
    scope: 'local',
    permissions: ['sound:read'],
    execute: async () => {
      const ready = HORROR_SOUND_MANIFEST.filter((s) => s.assetStatus === 'ready').map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        description: s.description,
      }));
      return {
        ok: true,
        summary: `Found ${ready.length} sounds in the OMEN Sound Bar.`,
        data: { sounds: ready },
      };
    },
  });

  registry.register({
    name: 'play_sound',
    description: 'Plays a specific sound from the OMEN Horror Sound Bar by ID or mood/keyword.',
    inputSchema: z.object({
      soundId: z.string().trim().min(1).optional(),
      query: z.string().trim().min(1).optional(),
      scope: z.enum(['local', 'room']).default('room'),
    }),
    jsonSchema: {
      type: 'object',
      properties: {
        soundId: { type: 'string' },
        query: { type: 'string' },
        scope: { type: 'string', enum: ['local', 'room'] },
      },
    },
    riskLevel: 'medium',
    scope: 'room',
    permissions: ['sound:play'],
    execute: async (input) => {
      if (!adapters.soundBar) {
        return { ok: false, summary: 'Sound Bar controller is unavailable.', errorCode: 'SOUND_UNAVAILABLE' };
      }

      const readySounds = HORROR_SOUND_MANIFEST.filter(
        (s) => s.assetStatus === 'ready' && !adapters.soundBar!.unavailableSoundIds.includes(s.id)
      );

      let chosen = input.soundId ? getSoundById(input.soundId) : undefined;
      if (!chosen && input.query) {
        const q = input.query.toLowerCase();
        chosen =
          readySounds.find(
            (s) =>
              s.id.toLowerCase() === q ||
              s.name.toLowerCase().includes(q) ||
              s.description.toLowerCase().includes(q) ||
              s.category.toLowerCase().includes(q)
          ) ?? readySounds[0];
      }
      if (!chosen) {
        chosen = readySounds[0];
      }

      if (!chosen) {
        return { ok: false, summary: 'No playable sounds are currently available.', errorCode: 'NO_SOUNDS' };
      }

      const ok =
        input.scope === 'local'
          ? await adapters.soundBar.previewSound(chosen.id)
          : await adapters.soundBar.broadcastSound(chosen.id);

      if (!ok) {
        return {
          ok: false,
          summary: adapters.soundBar.lastError || `Could not play "${chosen.name}".`,
          errorCode: 'PLAY_FAILED',
        };
      }

      adapters.onSoundPlayed?.(chosen.id);
      return {
        ok: true,
        summary: `Playing "${chosen.name}" (${input.scope}).`,
        data: { soundId: chosen.id, name: chosen.name },
      };
    },
  });

  registry.register({
    name: 'play_random_sound',
    description: 'Plays a random sound from the OMEN Sound Bar, avoiding repeating the last played sound.',
    inputSchema: z.object({
      scope: z.enum(['local', 'room']).default('room'),
      avoidRepeat: z.boolean().default(true),
    }),
    jsonSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: ['local', 'room'] },
        avoidRepeat: { type: 'boolean' },
      },
    },
    riskLevel: 'medium',
    scope: 'room',
    permissions: ['sound:play'],
    execute: async (input) => {
      if (!adapters.soundBar) {
        return { ok: false, summary: 'Sound Bar controller is unavailable.', errorCode: 'SOUND_UNAVAILABLE' };
      }
      const lastId = adapters.getLastSoundId?.() ?? null;
      const pool = HORROR_SOUND_MANIFEST.filter(
        (s) =>
          s.assetStatus === 'ready' &&
          !adapters.soundBar!.unavailableSoundIds.includes(s.id) &&
          (!input.avoidRepeat || s.id !== lastId)
      );
      const fallbackPool = HORROR_SOUND_MANIFEST.filter((s) => s.assetStatus === 'ready');
      const candidates = pool.length > 0 ? pool : fallbackPool;
      if (candidates.length === 0) {
        return { ok: false, summary: 'No sounds available in catalogue.', errorCode: 'NO_SOUNDS' };
      }

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      const ok =
        input.scope === 'local'
          ? await adapters.soundBar.previewSound(chosen.id)
          : await adapters.soundBar.broadcastSound(chosen.id);

      if (!ok) {
        return {
          ok: false,
          summary: adapters.soundBar.lastError || `Could not play "${chosen.name}".`,
          errorCode: 'PLAY_FAILED',
        };
      }

      adapters.onSoundPlayed?.(chosen.id);
      return {
        ok: true,
        summary: `Playing "${chosen.name}".`,
        data: { soundId: chosen.id, name: chosen.name },
      };
    },
  });

  registry.register({
    name: 'stop_sound',
    description: 'Stops all currently playing OMEN Sound Bar audio.',
    inputSchema: z.object({}),
    jsonSchema: { type: 'object', properties: {} },
    riskLevel: 'low',
    scope: 'local',
    permissions: ['sound:stop'],
    execute: async () => {
      if (!adapters.soundBar) {
        return { ok: false, summary: 'Sound Bar controller is unavailable.', errorCode: 'SOUND_UNAVAILABLE' };
      }
      adapters.soundBar.stopAll();
      return { ok: true, summary: 'Stopped OMEN sound playback.' };
    },
  });

  registry.register({
    name: 'set_sound_volume',
    description: 'Sets the OMEN Sound Bar master volume (0 to 100 percent).',
    inputSchema: z.object({
      percent: z.number().min(0).max(100),
    }),
    jsonSchema: {
      type: 'object',
      properties: { percent: { type: 'number', minimum: 0, maximum: 100 } },
      required: ['percent'],
    },
    riskLevel: 'low',
    scope: 'local',
    permissions: ['sound:volume'],
    execute: async (input) => {
      if (!adapters.soundBar) {
        return { ok: false, summary: 'Sound Bar controller is unavailable.', errorCode: 'SOUND_UNAVAILABLE' };
      }
      adapters.soundBar.setMasterVolume(input.percent / 100);
      return { ok: true, summary: `Set OMEN sound volume to ${Math.round(input.percent)}%.` };
    },
  });

  // 3. Emoji & Reaction Controller (Reuses existing useMeetingReactions & ALLOWED_EMOJIS)
  registry.register({
    name: 'send_reaction',
    description:
      'Sends a horror emoji reaction (👻, 💀, 🧟, 🦇, 🔪, 🕯️) to the meeting room through the existing reaction pipeline.',
    inputSchema: z.object({
      emoji: z.enum(ALLOWED_EMOJIS),
      targetParticipant: z.string().trim().min(1).optional(),
    }),
    jsonSchema: {
      type: 'object',
      properties: {
        emoji: { type: 'string', enum: [...ALLOWED_EMOJIS] },
        targetParticipant: { type: 'string' },
      },
      required: ['emoji'],
    },
    riskLevel: 'low',
    scope: 'room',
    permissions: ['reactions:send'],
    execute: async (input, ctx) => {
      if (!adapters.sendReaction) {
        return { ok: false, summary: 'Reaction controller is unavailable.', errorCode: 'REACTION_UNAVAILABLE' };
      }
      if (input.targetParticipant) {
        const target = ctx.participants.find(
          (p) =>
            p.identity === input.targetParticipant ||
            p.name.toLowerCase() === input.targetParticipant?.toLowerCase()
        );
        if (!target) {
          return {
            ok: false,
            summary: `Participant "${input.targetParticipant}" is not in this meeting.`,
            errorCode: 'PARTICIPANT_NOT_FOUND',
          };
        }
      }
      const ok = await adapters.sendReaction(input.emoji);
      if (ok === false) {
        return {
          ok: false,
          summary: 'Reaction could not be sent (cooldown or connection state).',
          errorCode: 'REACTION_REJECTED',
        };
      }
      adapters.onReactionSent?.(input.emoji);
      const meta = HORROR_REACTION_META[input.emoji];
      return {
        ok: true,
        summary: input.targetParticipant
          ? `Sent ${meta.label} (${input.emoji}) toward ${input.targetParticipant}.`
          : `Sent ${meta.label} (${input.emoji}) to the room.`,
      };
    },
  });

  // 4. Meeting Interaction Controller
  registry.register({
    name: 'list_participants',
    description: 'Lists the authenticated participants currently in the meeting room.',
    inputSchema: z.object({}),
    jsonSchema: { type: 'object', properties: {} },
    riskLevel: 'low',
    scope: 'local',
    permissions: ['room:read'],
    execute: async (_input, ctx) => {
      return {
        ok: true,
        summary: `${ctx.participants.length} participant(s) in room ${ctx.meetingId}: ${ctx.participants
          .map((p) => p.name)
          .join(', ')}.`,
        data: { participants: ctx.participants },
      };
    },
  });
}
