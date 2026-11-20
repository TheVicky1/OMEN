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
const MAX_SEEN_IDS = 1000;

export function useMeetingReactions({
  room,
  localParticipantName,
}: UseMeetingReactionsOptions): UseMeetingReactionsReturn {
  const [activeReactions, setActiveReactions] = useState<ActiveReaction[]>([]);
  const [isConnected, setIsConnected] = useState<boolean>(() => {
    return Boolean(room && room.state === ConnectionState.Connected);
  });
  const timeoutsRef = useRef<Map<string, NodeJS.Timeout | number>>(new Map());
  const activeIdsRef = useRef<Set<string>>(new Set());
  const seenIdsRef = useRef<Set<string>>(new Set());

  // Track room connection state reactively
  useEffect(() => {
    if (!room) {
      setIsConnected(false);
      return;
    }

    const updateState = (state: ConnectionState) => {
      setIsConnected(state === ConnectionState.Connected);
    };

    updateState(room.state);
    room.on(RoomEvent.ConnectionStateChanged, updateState);

    return () => {
      room.off(RoomEvent.ConnectionStateChanged, updateState);
    };
  }, [room]);

  // Cleanup all timers and tracking sets on unmount or room switch
  useEffect(() => {
    const timeouts = timeoutsRef.current;
    const activeIds = activeIdsRef.current;
    const seenIds = seenIdsRef.current;

    return () => {
      timeouts.forEach((timer) => clearTimeout(timer));
      timeouts.clear();
      activeIds.clear();
      seenIds.clear();
    };
  }, [room]);

  // Helper to schedule removal of a reaction (strictly for admitted reactions)
  const scheduleRemoval = useCallback((id: string) => {
    // Clear any previous timer with this exact ID to guarantee clean ownership
    const existing = timeoutsRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timeoutsRef.current.delete(id);
    }

    const timer = setTimeout(() => {
      activeIdsRef.current.delete(id);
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

      const id = wireReaction.id;

      // 1. Deduplication Guard: drop if already processed
      if (seenIdsRef.current.has(id)) {
        return;
      }
      seenIdsRef.current.add(id);
      if (seenIdsRef.current.size > MAX_SEEN_IDS) {
        const iter = seenIdsRef.current.values();
        for (let i = 0; i < 200; i++) {
          const item = iter.next();
          if (item.done) break;
          seenIdsRef.current.delete(item.value);
        }
      }

      // 2. Concurrency Cap: drop excess reactions if 30 are already actively rendering
      // Synchronously inspected via activeIdsRef so burst packets in the same tick are dropped
      if (activeIdsRef.current.size >= MAX_ACTIVE_REACTIONS) {
        return;
      }

      const { identity, name } = resolveSenderIdentity(participant);

      // Discard echo from local participant
      if (room.localParticipant?.identity && identity === room.localParticipant.identity) {
        return;
      }

      const newReaction: ActiveReaction = {
        id,
        emoji: wireReaction.emoji,
        senderName: name,
        isLocal: false,
        xOffsetPercent: Math.floor(Math.random() * 80) + 10,
      };

      activeIdsRef.current.add(id);
      setActiveReactions((prev) => [...prev, newReaction]);
      // Crucial: Only schedule removal timer for admitted reaction
      scheduleRemoval(id);
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, scheduleRemoval]);

  const canSend = isConnected;

  const sendReaction = useCallback(
    async (emoji: AllowedEmoji): Promise<void> => {
      if (!room || !canSend) return;

      // Concurrency check before admitting local reaction
      if (activeIdsRef.current.size >= MAX_ACTIVE_REACTIONS) {
        return;
      }

      const id = crypto.randomUUID();
      const timestamp = Date.now();

      seenIdsRef.current.add(id);
      activeIdsRef.current.add(id);

      // Add local active reaction immediately
      const localReaction: ActiveReaction = {
        id,
        emoji,
        senderName: localParticipantName || 'You',
        isLocal: true,
        xOffsetPercent: Math.floor(Math.random() * 80) + 10,
      };

      setActiveReactions((prev) => [...prev, localReaction]);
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
