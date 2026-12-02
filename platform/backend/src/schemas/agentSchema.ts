import { z } from 'zod';

export const VISUAL_EFFECT_TYPES = [
  'flicker',
  'flash',
  'dark_atmosphere',
  'glitch',
  'vignette_pulse',
] as const;

export const ALLOWED_HORROR_EMOJIS = ['👻', '💀', '🧟', '🦇', '🔪', '🕯️'] as const;

export const capabilityDescriptorSchema = z.object({
  name: z.string().trim().min(1).max(64),
  description: z.string().trim().min(1).max(300),
  jsonSchema: z.object({
    type: z.literal('object'),
    properties: z.record(z.unknown()),
    required: z.array(z.string()).optional(),
  }),
  riskLevel: z.enum(['low', 'medium', 'high']),
  scope: z.enum(['local', 'room', 'targeted']),
  requiresConfirmation: z.boolean().optional(),
});

export const agentPlanRequestSchema = z
  .object({
    commandId: z.string().uuid(),
    instruction: z.string().trim().min(1, 'Instruction cannot be empty').max(600),
    context: z.object({
      meetingId: z.string().trim().min(1).max(64),
      participants: z
        .array(
          z.object({
            identity: z.string().trim().min(1).max(64),
            name: z.string().trim().min(1).max(64),
          })
        )
        .max(24),
      activeVisualEffects: z.array(z.string().max(40)).max(12).default([]),
      activeSounds: z.array(z.string().max(64)).max(16).default([]),
      lastSoundId: z.string().max(64).nullable().optional(),
      lastReaction: z.string().max(16).nullable().optional(),
      horrorEnabled: z.boolean().default(true),
      availableSounds: z
        .array(
          z.object({
            id: z.string().max(64),
            name: z.string().max(64),
            category: z.string().max(40),
            description: z.string().max(200),
          })
        )
        .max(32)
        .default([]),
      history: z
        .array(
          z.object({
            role: z.enum(['user', 'assistant']),
            text: z.string().max(400),
          })
        )
        .max(12)
        .default([]),
    }),
    capabilities: z.array(capabilityDescriptorSchema).max(32).optional(),
  })
  .strict();

export type AgentPlanRequest = z.infer<typeof agentPlanRequestSchema>;

/**
 * Server-authoritative per-tool argument validation schemas.
 */
export const SERVER_TOOL_ARG_SCHEMAS: Record<string, z.ZodType<Record<string, unknown>>> = {
  trigger_visual_effect: z
    .object({
      effect: z.enum(VISUAL_EFFECT_TYPES),
      scope: z.enum(['local', 'room', 'targeted']).default('local'),
      count: z.number().int().min(1).max(8).optional(),
      durationMs: z.number().int().min(400).max(30000).optional(),
      intensity: z.enum(['full', 'reduced']).optional(),
      targetParticipant: z.string().trim().min(1).max(64).optional(),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  stop_visual_effects: z
    .object({
      effect: z.enum(VISUAL_EFFECT_TYPES).optional(),
      scope: z.enum(['local', 'room']).default('room'),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  list_sounds: z
    .object({
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  play_sound: z
    .object({
      soundId: z.string().trim().min(1).max(64).optional(),
      query: z.string().trim().min(1).max(120).optional(),
      scope: z.enum(['local', 'room']).default('room'),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  play_random_sound: z
    .object({
      scope: z.enum(['local', 'room']).default('room'),
      avoidRepeat: z.boolean().default(true),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  stop_sound: z
    .object({
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  set_sound_volume: z
    .object({
      percent: z.number().min(0).max(100),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  send_reaction: z
    .object({
      emoji: z.enum(ALLOWED_HORROR_EMOJIS),
      targetParticipant: z.string().trim().min(1).max(64).optional(),
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
  list_participants: z
    .object({
      delayMs: z.number().int().min(0).max(60000).optional(),
      parallelGroup: z.string().max(32).optional(),
    })
    .transform((v) => v as Record<string, unknown>),
};

export interface ValidatedPlannedStep {
  stepId: string;
  toolName: string;
  args: Record<string, unknown>;
  delayMs?: number;
  parallelGroup?: string;
}

export interface AgentPlanResponse {
  commandId: string;
  reply: string;
  needsClarification: boolean;
  requiresConfirmation: boolean;
  model: string;
  steps: ValidatedPlannedStep[];
}

