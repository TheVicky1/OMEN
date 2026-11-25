import { describe, it, expect } from 'vitest';
import {
  PROTOCOL_VERSION,
  MAX_PAYLOAD_BYTES,
  ChatMessageWireSchema,
  EmojiReactionWireSchema,
  SoundEventWireSchema,
  ALLOWED_EMOJIS,
} from './collaborationProtocol';
import {
  encodePayload,
  decodePayloadSafely,
  parseChatMessageWire,
  parseEmojiReactionWire,
  resolveSenderIdentity,
} from './collaborationTransport';

describe('Collaboration Protocol & Transport', () => {
  const validUUID = 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d';

  describe('ChatMessageWireSchema', () => {
    it('UT-PROT-01: validates a valid chat message payload', () => {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: validUUID,
        text: 'Hello everyone!',
        timestamp: 1700000000000,
      };
      const result = ChatMessageWireSchema.safeParse(payload);
      expect(result.success).toBe(true);
    });

    it('UT-PROT-02: rejects chat message with empty or whitespace-only text', () => {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: validUUID,
        text: '   ',
        timestamp: 1700000000000,
      };
      const result = ChatMessageWireSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it('UT-PROT-03: rejects chat message exceeding 500 characters', () => {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: validUUID,
        text: 'a'.repeat(501),
        timestamp: 1700000000000,
      };
      const result = ChatMessageWireSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it('UT-PROT-04: rejects unsupported protocol version', () => {
      const payload = {
        version: '9.9.9',
        type: 'chat_message',
        id: validUUID,
        text: 'Valid text',
        timestamp: 1700000000000,
      };
      const result = ChatMessageWireSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });

    it('UT-PROT-05: rejects unknown message type', () => {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'unsupported_type',
        id: validUUID,
        text: 'Valid text',
        timestamp: 1700000000000,
      };
      const result = ChatMessageWireSchema.safeParse(payload);
      expect(result.success).toBe(false);
    });
  });

  describe('EmojiReactionWireSchema', () => {
    it('UT-PROT-06: validates all approved emojis', () => {
      for (const emoji of ALLOWED_EMOJIS) {
        const payload = {
          version: PROTOCOL_VERSION,
          type: 'emoji_reaction',
          id: validUUID,
          emoji,
          timestamp: 1700000000000,
        };
        const result = EmojiReactionWireSchema.safeParse(payload);
        expect(result.success).toBe(true);
      }
    });

    it('UT-PROT-07: rejects unapproved and legacy Layer 1 emojis and symbols', () => {
      const unapproved = ['👍', '👏', '❤️', '😂', '😮', '🎉', '🔥', 'hello', ''];
      for (const emoji of unapproved) {
        const payload = {
          version: PROTOCOL_VERSION,
          type: 'emoji_reaction',
          id: validUUID,
          emoji,
          timestamp: 1700000000000,
        };
        const result = EmojiReactionWireSchema.safeParse(payload);
        expect(result.success).toBe(false);
      }
    });
  });

  describe('Transport encoding, decoding and identity resolution', () => {
    it('UT-PROT-08: encodes and decodes payloads correctly', () => {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: validUUID,
        text: 'Test roundtrip text',
        timestamp: 1700000000000,
      };
      const bytes = encodePayload(payload);
      expect(bytes).toBeInstanceOf(Uint8Array);

      const decoded = decodePayloadSafely(bytes);
      expect(decoded).toEqual(payload);
      const parsed = parseChatMessageWire(decoded);
      expect(parsed).toEqual(payload);
    });

    it('UT-PROT-09: handles corrupted JSON bytes gracefully without throwing', () => {
      const corruptedBytes = new Uint8Array([1, 2, 3, 255, 254]);
      const decoded = decodePayloadSafely(corruptedBytes);
      expect(decoded).toBeNull();
      expect(parseChatMessageWire(decoded)).toBeNull();
      expect(parseEmojiReactionWire(decoded)).toBeNull();
    });

    it('UT-PROT-10: drops oversized payloads exceeding 16KB limit before parsing', () => {
      const oversizedBytes = new Uint8Array(MAX_PAYLOAD_BYTES + 1);
      const decoded = decodePayloadSafely(oversizedBytes);
      expect(decoded).toBeNull();
    });

    it('UT-PROT-11: resolves sender identity directly from participant object', () => {
      const participant = {
        identity: 'user-uuid-1234',
        name: 'Alice',
      };
      const res = resolveSenderIdentity(participant);
      expect(res.identity).toBe('user-uuid-1234');
      expect(res.name).toBe('Alice');

      // Fallback when name is omitted
      const unnamed = { identity: 'user-uuid-5678' };
      const res2 = resolveSenderIdentity(unnamed);
      expect(res2.name).toBe('Guest-user-u');

      // Fallback when participant is undefined
      const res3 = resolveSenderIdentity(undefined);
      expect(res3.identity).toBe('unknown');
    });
  });

  describe('SoundEventWireSchema', () => {
    it('UT-PROT-12: validates valid sound_effect play and stop_ambience payloads', () => {
      const playPayload = {
        version: PROTOCOL_VERSION,
        type: 'sound_effect',
        id: validUUID,
        soundId: 'ghost-whisper',
        action: 'play',
        timestamp: 1700000000000,
      };
      expect(SoundEventWireSchema.safeParse(playPayload).success).toBe(true);

      const stopPayload = {
        ...playPayload,
        action: 'stop_ambience',
      };
      expect(SoundEventWireSchema.safeParse(stopPayload).success).toBe(true);
    });

    it('UT-PROT-13: rejects invalid sound actions or empty soundIds', () => {
      expect(
        SoundEventWireSchema.safeParse({
          version: PROTOCOL_VERSION,
          type: 'sound_effect',
          id: validUUID,
          soundId: '',
          action: 'play',
          timestamp: 1700000000000,
        }).success
      ).toBe(false);

      expect(
        SoundEventWireSchema.safeParse({
          version: PROTOCOL_VERSION,
          type: 'sound_effect',
          id: validUUID,
          soundId: 'ghost-whisper',
          action: 'arbitrary_url',
          timestamp: 1700000000000,
        }).success
      ).toBe(false);
    });
  });
});

