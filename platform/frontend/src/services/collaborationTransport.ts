import {
  MAX_PAYLOAD_BYTES,
  ChatMessageWireSchema,
  EmojiReactionWireSchema,
  SoundEventWireSchema,
  AgentEffectWireSchema,
  type ChatMessageWire,
  type EmojiReactionWire,
  type SoundEventWire,
  type AgentEffectWire,
} from './collaborationProtocol';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

/**
 * Encodes payload object to Uint8Array for LiveKit data channel transmission.
 */
export function encodePayload<T>(payload: T): Uint8Array<ArrayBuffer> {
  const encoded = encoder.encode(JSON.stringify(payload));
  return new Uint8Array(encoded.buffer as ArrayBuffer, encoded.byteOffset, encoded.byteLength) as Uint8Array<ArrayBuffer>;
}

/**
 * Safely decodes wire bytes with strict 16KB size guard before JSON parsing.
 */
export function decodePayloadSafely(bytes: Uint8Array): unknown {
  if (bytes.byteLength > MAX_PAYLOAD_BYTES) {
    console.warn(`[OMEN:Transport] Dropped oversized payload (${bytes.byteLength} bytes > ${MAX_PAYLOAD_BYTES} bytes limit)`);
    return null;
  }
  try {
    const text = decoder.decode(bytes);
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Safely parses and validates a chat message wire payload.
 */
export function parseChatMessageWire(data: unknown): ChatMessageWire | null {
  const result = ChatMessageWireSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Safely parses and validates an emoji reaction wire payload.
 */
export function parseEmojiReactionWire(data: unknown): EmojiReactionWire | null {
  const result = EmojiReactionWireSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Safely parses and validates a sound effect wire payload.
 */
export function parseSoundEventWire(data: unknown): SoundEventWire | null {
  const result = SoundEventWireSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Safely parses and validates an agent visual effect wire payload.
 */
export function parseAgentEffectWire(data: unknown): AgentEffectWire | null {
  const result = AgentEffectWireSchema.safeParse(data);
  return result.success ? result.data : null;
}

/**
 * Resolves verified sender identity directly from LiveKit Participant object.
 * Any identity provided in client JSON is ignored.
 */
export function resolveSenderIdentity(participant?: { identity?: string; name?: string }): {
  identity: string;
  name: string;
} {
  const identity = participant?.identity?.trim() || 'unknown';
  const name = participant?.name?.trim() || (identity.length > 8 ? `Guest-${identity.slice(0, 6)}` : identity);
  return { identity, name };
}
