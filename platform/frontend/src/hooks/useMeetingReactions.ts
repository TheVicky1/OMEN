import { useState, useEffect, useCallback, useRef } from 'react';
import { Room, RoomEvent, ConnectionState, RemoteParticipant } from 'livekit-client';
import {
  PROTOCOL_VERSION,
  TOPIC_REACTION,
  HORROR_REACTION_META,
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
  seed: number;
  durationMs: number;
}

export interface UseMeetingReactionsOptions {
  room: Room | null | undefined;
  localParticipantName: string;
}

export interface UseMeetingReactionsReturn {
  activeReactions: ActiveReaction[];
  sendReaction: (emoji: AllowedEmoji) => Promise<void>;
  canSend: boolean;
  isCooldownActive: boolean;
}

export const MAX_ACTIVE_REACTIONS = 6;
export const LOCAL_COOLDOWN_MS = 1000;
const REMOTE_RATE_LIMIT_WINDOW_MS = 1000;
const REMOTE_RATE_LIMIT_MAX = 2;
const MAX_SEEN_IDS = 1000;

/**
 * Deterministic 32-bit FNV-1a hash from reaction UUID so trajectories/variants
 * remain visually consistent without transmitting extra layout bytes on the wire.
 */
export function deriveSeedFromId(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % 1000000;
}

export function useMeetingReactions({
  room,
  localParticipantName,
}: UseMeetingReactionsOptions): UseMeetingReactionsReturn {
  const [activeReactions, setActiveReactions] = useState<ActiveReaction[]>([]);
  const [isCooldownActive, setIsCooldownActive] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(() => {
    return Boolean(room && room.state === ConnectionState.Connected);
  });

  const timeoutsRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const activeQueueRef = useRef<string[]>([]);
  const activeIdsRef = useRef<Set<string>>(new Set());
  const seenIdsRef = useRef<Set<string>>(new Set());
  const remoteRatesRef = useRef<Map<string, number[]>>(new Map());
  const lastSentAtRef = useRef<number>(0);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    const activeQueue = activeQueueRef.current;
    const activeIds = activeIdsRef.current;
    const seenIds = seenIdsRef.current;
    const remoteRates = remoteRatesRef.current;

    return () => {
      timeouts.forEach((timer) => clearTimeout(timer));
      timeouts.clear();
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
        cooldownTimerRef.current = null;
      }
      activeQueue.length = 0;
      activeIds.clear();
      seenIds.clear();
      remoteRates.clear();
    };
  }, [room]);

  const scheduleRemoval = useCallback((id: string, durationMs: number) => {
    const existing = timeoutsRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timeoutsRef.current.delete(id);
    }

    const timer = setTimeout(() => {
      activeIdsRef.current.delete(id);
      const idx = activeQueueRef.current.indexOf(id);
      if (idx !== -1) {
        activeQueueRef.current.splice(idx, 1);
      }
      setActiveReactions((prev) => prev.filter((r) => r.id !== id));
      timeoutsRef.current.delete(id);
    }, durationMs);

    timeoutsRef.current.set(id, timer);
  }, []);

  /**
   * Admits a reaction immediately at t=0.
   * Enforces MAX_ACTIVE_REACTIONS = 6 via deterministic FIFO oldest-eviction:
   * the oldest active reaction is cancelled and removed to make room for the newest.
   */
  const admitReaction = useCallback(
    (reaction: ActiveReaction) => {
      let evictedId: string | undefined;

      if (activeQueueRef.current.length >= MAX_ACTIVE_REACTIONS) {
        evictedId = activeQueueRef.current.shift();
        if (evictedId) {
          activeIdsRef.current.delete(evictedId);
          const evictedTimer = timeoutsRef.current.get(evictedId);
          if (evictedTimer) {
            clearTimeout(evictedTimer);
            timeoutsRef.current.delete(evictedId);
          }
        }
      }

      activeQueueRef.current.push(reaction.id);
      activeIdsRef.current.add(reaction.id);

      setActiveReactions((prev) => {
        const filtered = evictedId ? prev.filter((r) => r.id !== evictedId) : prev;
        return [...filtered, reaction];
      });

      scheduleRemoval(reaction.id, reaction.durationMs);
    },
    [scheduleRemoval]
  );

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

      const { identity, name } = resolveSenderIdentity(participant);

      // 2. Discard echo from local participant (sender plays locally on click)
      if (room.localParticipant?.identity && identity === room.localParticipant.identity) {
        return;
      }

      // 3. Per-remote-sender rate limit (max 2 reactions / 1000ms)
      const now = Date.now();
      const history = remoteRatesRef.current.get(identity) || [];
      const recent = history.filter((t) => now - t < REMOTE_RATE_LIMIT_WINDOW_MS);
      if (recent.length >= REMOTE_RATE_LIMIT_MAX) {
        return;
      }
      recent.push(now);
      remoteRatesRef.current.set(identity, recent);

      // Record UUID after passing rate-limit gate
      seenIdsRef.current.add(id);
      if (seenIdsRef.current.size > MAX_SEEN_IDS) {
        const iter = seenIdsRef.current.values();
        for (let i = 0; i < 200; i++) {
          const item = iter.next();
          if (item.done) break;
          seenIdsRef.current.delete(item.value);
        }
      }

      const meta = HORROR_REACTION_META[wireReaction.emoji];
      const newReaction: ActiveReaction = {
        id,
        emoji: wireReaction.emoji,
        senderName: name,
        isLocal: false,
        seed: deriveSeedFromId(id),
        durationMs: meta.durationMs,
      };

      // Start immediately upon receipt (immune to device clock skew)
      admitReaction(newReaction);
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, admitReaction]);

  const canSend = isConnected;

  const sendReaction = useCallback(
    async (emoji: AllowedEmoji): Promise<void> => {
      if (!room || !canSend) return;

      const now = Date.now();
      if (now - lastSentAtRef.current < LOCAL_COOLDOWN_MS) {
        return;
      }
      lastSentAtRef.current = now;
      setIsCooldownActive(true);
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
      cooldownTimerRef.current = setTimeout(() => {
        setIsCooldownActive(false);
        cooldownTimerRef.current = null;
      }, LOCAL_COOLDOWN_MS);

      const id = crypto.randomUUID();
      const meta = HORROR_REACTION_META[emoji];

      seenIdsRef.current.add(id);

      const localReaction: ActiveReaction = {
        id,
        emoji,
        senderName: localParticipantName || 'You',
        isLocal: true,
        seed: deriveSeedFromId(id),
        durationMs: meta.durationMs,
      };

      admitReaction(localReaction);

      // Wire payload strictly excludes identity fields
      const wirePayload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id,
        emoji,
        timestamp: now,
      };

      try {
        const payloadBytes = encodePayload(wirePayload);
        await room.localParticipant.publishData(payloadBytes, {
          reliable: false,
          topic: TOPIC_REACTION,
        });
      } catch (err) {
        console.warn('[OMEN:Reaction] Failed to transmit lossy reaction:', err);
      }
    },
    [room, canSend, localParticipantName, admitReaction]
  );

  return {
    activeReactions,
    sendReaction,
    canSend,
    isCooldownActive,
  };
}
