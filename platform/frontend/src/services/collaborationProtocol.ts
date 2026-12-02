import { z } from 'zod';

export const PROTOCOL_VERSION = '1.0.0';
export const MAX_PAYLOAD_BYTES = 16384; // 16 KB strict wire limit
export const TOPIC_CHAT = 'omen-chat';
export const TOPIC_REACTION = 'omen-reaction';
export const TOPIC_SOUND = 'omen-sound';
export const TOPIC_AGENT = 'omen-agent';

export const ALLOWED_EMOJIS = ['👻', '💀', '🧟', '🦇', '🔪', '🕯️'] as const;
export type AllowedEmoji = (typeof ALLOWED_EMOJIS)[number];
export const AllowedEmojiEnum = z.enum(ALLOWED_EMOJIS);

export type HorrorReactionKey = 'ghost' | 'skull' | 'zombie' | 'bat' | 'knife' | 'candle';

export interface HorrorReactionMetadata {
  emoji: AllowedEmoji;
  key: HorrorReactionKey;
  label: string;
  title: string;
  durationMs: number;
}

export const HORROR_REACTION_META: Record<AllowedEmoji, HorrorReactionMetadata> = {
  '👻': {
    emoji: '👻',
    key: 'ghost',
    label: 'Ghost',
    title: 'The Phantom Crossing',
    durationMs: 1650,
  },
  '💀': {
    emoji: '💀',
    key: 'skull',
    label: 'Flaming Skull',
    title: 'The Flaming Skull',
    durationMs: 4500,
  },
  '🧟': {
    emoji: '🧟',
    key: 'zombie',
    label: 'Zombie',
    title: 'The Undead Jumpscare',
    durationMs: 2800,
  },
  '🦇': {
    emoji: '🦇',
    key: 'bat',
    label: 'Bat Swarm',
    title: 'The Midnight Swarm',
    durationMs: 1900,
  },
  '🔪': {
    emoji: '🔪',
    key: 'knife',
    label: 'Knife Slash',
    title: 'The Sudden Slash',
    durationMs: 3200,
  },
  '🕯️': {
    emoji: '🕯️',
    key: 'candle',
    label: 'Haunted Candle',
    title: 'The Haunted Flame',
    durationMs: 5500,
  },
};

/**
 * Chat Message Wire Payload Schema
 * Note: senderIdentity and senderName are intentionally omitted on the wire to prevent spoofing.
 * The receiver binds identity strictly from the verified LiveKit DataReceived participant.
 */
export const ChatMessageWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('chat_message'),
  id: z.string().uuid(),
  text: z.string().trim().min(1).max(500),
  timestamp: z.number().int().positive(),
});

export type ChatMessageWire = z.infer<typeof ChatMessageWireSchema>;

/**
 * Emoji Reaction Wire Payload Schema
 * Note: senderIdentity and senderName are intentionally omitted on the wire.
 */
export const EmojiReactionWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('emoji_reaction'),
  id: z.string().uuid(),
  emoji: AllowedEmojiEnum,
  timestamp: z.number().int().positive(),
});

export type EmojiReactionWire = z.infer<typeof EmojiReactionWireSchema>;

/**
 * Internal Domain Models (Enriched with verified LiveKit identity)
 */
export interface EnrichedChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  text: string;
  timestamp: number;
  isLocal: boolean;
  status?: 'sending' | 'sent' | 'failed';
}

export interface EnrichedReaction {
  id: string;
  senderIdentity: string;
  senderName: string;
  emoji: AllowedEmoji;
  timestamp: number;
  isLocal: boolean;
}

/**
 * Horror Sound Bar Wire Payload Schema (Layer 2 Phase 2)
 * Note: senderIdentity and senderName are intentionally omitted on the wire.
 * Arbitrary URLs/paths are forbidden; soundId is validated against horrorSoundManifest.
 */
export const SoundEventWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('sound_effect'),
  id: z.string().uuid(),
  soundId: z.string().trim().min(1).max(64),
  action: z.enum(['play', 'stop_ambience']),
  timestamp: z.number().int().positive(),
});

export type SoundEventWire = z.infer<typeof SoundEventWireSchema>;

export const AgentEffectWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('agent_visual_effect'),
  id: z.string().uuid(),
  action: z.enum(['trigger', 'stop']),
  effect: z.enum(['flicker', 'flash', 'dark_atmosphere', 'glitch', 'vignette_pulse']),
  count: z.number().int().min(1).max(8).optional(),
  durationMs: z.number().int().min(400).max(30000).optional(),
  intensity: z.enum(['full', 'reduced']).optional(),
  targetParticipantIdentity: z.string().trim().min(1).max(64).optional(),
  timestamp: z.number().int().positive(),
});

export type AgentEffectWire = z.infer<typeof AgentEffectWireSchema>;

