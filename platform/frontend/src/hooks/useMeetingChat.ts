import { useState, useEffect, useCallback, useRef } from 'react';
import { Room, RoomEvent, ConnectionState, RemoteParticipant } from 'livekit-client';
import {
  PROTOCOL_VERSION,
  TOPIC_CHAT,
  type EnrichedChatMessage,
} from '../services/collaborationProtocol';
import {
  encodePayload,
  decodePayloadSafely,
  parseChatMessageWire,
  resolveSenderIdentity,
} from '../services/collaborationTransport';
import { playUiSound } from '../services/uiAudio';

export type ChatMessage = EnrichedChatMessage;

export interface UseMeetingChatOptions {
  room: Room | null | undefined;
  localParticipantName: string;
}

export interface UseMeetingChatReturn {
  messages: ChatMessage[];
  unreadCount: number;
  isChatOpen: boolean;
  toggleChat: () => void;
  closeChat: () => void;
  openChat: () => void;
  sendMessage: (text: string) => Promise<boolean>;
  retryMessage: (messageId: string) => Promise<boolean>;
  canSend: boolean;
}

const MAX_MESSAGES = 200;
const MAX_SEEN_IDS = 1000;
const INCOMING_RATE_LIMIT_WINDOW_MS = 1000;
const INCOMING_RATE_LIMIT_MAX = 10; // Max 10 messages/sec per participant

export function useMeetingChat({
  room,
  localParticipantName,
}: UseMeetingChatOptions): UseMeetingChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isConnected, setIsConnected] = useState<boolean>(() => {
    return Boolean(room && room.state === ConnectionState.Connected);
  });

  const isChatOpenRef = useRef<boolean>(isChatOpen);
  isChatOpenRef.current = isChatOpen;

  const seenIdsRef = useRef<Set<string>>(new Set());
  const incomingRatesRef = useRef<Map<string, number[]>>(new Map());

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

  // Reset or clear messages when switching rooms
  useEffect(() => {
    setMessages([]);
    setUnreadCount(0);
    seenIdsRef.current.clear();
    incomingRatesRef.current.clear();
  }, [room]);

  // Handle incoming data channel messages
  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (
      payload: Uint8Array,
      participant?: RemoteParticipant,
      _kind?: unknown,
      topic?: string
    ) => {
      // Filter by topic
      if (topic !== TOPIC_CHAT) return;

      // Decode with size guard (max 16KB)
      const data = decodePayloadSafely(payload);
      if (!data) return;

      // Validate wire schema
      const wireMessage = parseChatMessageWire(data);
      if (!wireMessage) return;

      // Deduplication guard
      if (seenIdsRef.current.has(wireMessage.id)) {
        return;
      }
      seenIdsRef.current.add(wireMessage.id);
      if (seenIdsRef.current.size > MAX_SEEN_IDS) {
        // Prune older entries
        const iterator = seenIdsRef.current.values();
        for (let i = 0; i < 200; i++) {
          const item = iterator.next();
          if (item.done) break;
          seenIdsRef.current.delete(item.value);
        }
      }

      // Zero-Trust Sender Identity Binding
      const { identity, name } = resolveSenderIdentity(participant);

      // Ignore if echoed back from local participant identity
      if (room.localParticipant?.identity && identity === room.localParticipant.identity) {
        return;
      }

      // Incoming rate limit guard (per participant identity)
      const now = Date.now();
      const timestamps = incomingRatesRef.current.get(identity) || [];
      const recentTimestamps = timestamps.filter((t) => now - t < INCOMING_RATE_LIMIT_WINDOW_MS);
      if (recentTimestamps.length >= INCOMING_RATE_LIMIT_MAX) {
        console.warn(`[OMEN:Chat] Dropped message from ${identity} due to incoming rate limit`);
        return;
      }
      recentTimestamps.push(now);
      incomingRatesRef.current.set(identity, recentTimestamps);

      const receivedMessage: ChatMessage = {
        id: wireMessage.id,
        senderIdentity: identity,
        senderName: name,
        text: wireMessage.text,
        timestamp: wireMessage.timestamp,
        isLocal: false,
        status: 'sent',
      };

      setMessages((prev) => [...prev.slice(-(MAX_MESSAGES - 1)), receivedMessage]);
      playUiSound('chatReceive', 0.68, 400);

      if (!isChatOpenRef.current) {
        setUnreadCount((c) => c + 1);
      }
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room]);

  const toggleChat = useCallback(() => {
    setIsChatOpen((prev) => {
      const next = !prev;
      if (next) {
        setUnreadCount(0);
      }
      return next;
    });
  }, []);

  const openChat = useCallback(() => {
    setIsChatOpen(true);
    setUnreadCount(0);
  }, []);

  const closeChat = useCallback(() => {
    setIsChatOpen(false);
  }, []);

  const canSend = isConnected;

  const sendMessage = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim();
      if (!trimmed || !room || !canSend) {
        return false;
      }

      const id = crypto.randomUUID();
      const timestamp = Date.now();

      // Optimistic local echo
      const localMessage: ChatMessage = {
        id,
        senderIdentity: room.localParticipant?.identity || 'local',
        senderName: localParticipantName || 'You',
        text: trimmed,
        timestamp,
        isLocal: true,
        status: 'sending',
      };

      setMessages((prev) => [...prev.slice(-(MAX_MESSAGES - 1)), localMessage]);
      seenIdsRef.current.add(id);

      // Wire payload strictly excludes identity fields
      const wirePayload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id,
        text: trimmed,
        timestamp,
      };

      try {
        const payloadBytes = encodePayload(wirePayload);
        await room.localParticipant.publishData(payloadBytes, {
          reliable: true,
          topic: TOPIC_CHAT,
        });

        // Mark as sent
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: 'sent' } : m))
        );
        return true;
      } catch (err) {
        console.error('[OMEN:Chat] Failed to send chat message:', err);
        // Mark as failed
        setMessages((prev) =>
          prev.map((m) => (m.id === id ? { ...m, status: 'failed' } : m))
        );
        return false;
      }
    },
    [room, canSend, localParticipantName]
  );

  const retryMessage = useCallback(
    async (messageId: string): Promise<boolean> => {
      if (!room || !canSend) {
        return false;
      }

      const targetMessage = messages.find((m) => m.id === messageId);
      if (!targetMessage || !targetMessage.isLocal || targetMessage.status !== 'failed') {
        return false;
      }

      // Mark as sending while strictly preserving the original message ID
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, status: 'sending' } : m))
      );

      const wirePayload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: messageId, // Preserves original UUID!
        text: targetMessage.text,
        timestamp: targetMessage.timestamp,
      };

      try {
        const payloadBytes = encodePayload(wirePayload);
        await room.localParticipant.publishData(payloadBytes, {
          reliable: true,
          topic: TOPIC_CHAT,
        });

        // Mark as sent
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, status: 'sent' } : m))
        );
        return true;
      } catch (err) {
        console.error('[OMEN:Chat] Failed to retry sending chat message:', err);
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, status: 'failed' } : m))
        );
        return false;
      }
    },
    [messages, room, canSend]
  );

  return {
    messages,
    unreadCount,
    isChatOpen,
    toggleChat,
    closeChat,
    openChat,
    sendMessage,
    retryMessage,
    canSend,
  };
}
