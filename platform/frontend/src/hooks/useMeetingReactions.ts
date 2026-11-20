import { useState, useEffect, useCallback, useRef } from 'react';
import { Room, RoomEvent, ConnectionState, RemoteParticipant } from 'livekit-client';
import {
  PROTOCOL_VERSION,
  TOPIC_REACTION,
  type AllowedEmoji,
} from '../services/collaborationProtocol';
import {
  encodePayload,
  decodePayloadSafely,
  parseEmojiReactionWire,
  resolveSenderIdentity,
} from '../services/collaborationTransport';

export interface ActiveReaction {
  id: string;
  emoji: AllowedEmoji;
  senderName: string;
  isLocal: boolean;
  xOffsetPercent: number; // 10% - 90%
}

export interface UseMeetingReactionsOptions {
  room: Room | null | undefined;
  localParticipantName: string;
}

export interface UseMeetingReactionsReturn {
  activeReactions: ActiveReaction[];
  sendReaction: (emoji: AllowedEmoji) => Promise<void>;
  canSend: boolean;
}

const MAX_ACTIVE_REACTIONS = 30;
const REACTION_DURATION_MS = 3500;

export function useMeetingReactions({
  room,
  localParticipantName,
}: UseMeetingReactionsOptions): UseMeetingReactionsReturn {
  const [activeReactions, setActiveReactions] = useState<ActiveReaction[]>([]);
  const timeoutsRef = useRef<Map<string, NodeJS.Timeout | number>>(new Map());

  // Cleanup all timers on unmount
  useEffect(() => {
    const timeouts = timeoutsRef.current;
    return () => {
      timeouts.forEach((timer) => clearTimeout(timer));
      timeouts.clear();
    };
  }, []);

  // Helper to schedule removal of a reaction
  const scheduleRemoval = useCallback((id: string) => {
    const timer = setTimeout(() => {
      setActiveReactions((prev) => prev.filter((r) => r.id !== id));
      timeoutsRef.current.delete(id);
    }, REACTION_DURATION_MS);
    timeoutsRef.current.set(id, timer);
  }, []);

  // Handle incoming reactions over lossy data channel
  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: unknown,
      topic?: string
    ) => {
      if (topic !== TOPIC_REACTION) return;

      const data = decodePayloadSafely(payload);
      if (!data) return;

      const wireReaction = parseEmojiReactionWire(data);
      if (!wireReaction) return;

      const { identity, name } = resolveSenderIdentity(participant);

      // Discard echo from local participant
      if (room.localParticipant?.identity && identity === room.localParticipant.identity) {
        return;
      }

      const id = wireReaction.id;
      const newReaction: ActiveReaction = {
        id,
        emoji: wireReaction.emoji,
        senderName: name,
        isLocal: false,
        xOffsetPercent: Math.floor(Math.random() * 80) + 10,
      };

      setActiveReactions((prev) => {
        // Concurrency cap: drop excess if 30 active
        if (prev.length >= MAX_ACTIVE_REACTIONS) {
          return prev;
        }
        return [...prev, newReaction];
      });

      scheduleRemoval(id);
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, scheduleRemoval]);

  const canSend = Boolean(room && room.state === ConnectionState.Connected);

  const sendReaction = useCallback(
    async (emoji: AllowedEmoji): Promise<void> => {
      if (!room || !canSend) return;

      const id = crypto.randomUUID();
      const timestamp = Date.now();

      // Add local active reaction immediately
      const localReaction: ActiveReaction = {
        id,
        emoji,
        senderName: localParticipantName || 'You',
        isLocal: true,
        xOffsetPercent: Math.floor(Math.random() * 80) + 10,
      };

      setActiveReactions((prev) => {
        if (prev.length >= MAX_ACTIVE_REACTIONS) {
          return prev;
        }
        return [...prev, localReaction];
      });

      scheduleRemoval(id);

      // Wire payload strictly excludes identity fields
      const wirePayload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id,
        emoji,
        timestamp,
      };

      try {
        const payloadBytes = encodePayload(wirePayload);
        // Lossy transmission for real-time ephemeral reactions
        await room.localParticipant.publishData(payloadBytes, {
          reliable: false,
          topic: TOPIC_REACTION,
        });
      } catch (err) {
        console.warn('[OMEN:Reaction] Failed to transmit lossy reaction:', err);
      }
    },
    [room, canSend, localParticipantName, scheduleRemoval]
  );

  return {
    activeReactions,
    sendReaction,
    canSend,
  };
}
