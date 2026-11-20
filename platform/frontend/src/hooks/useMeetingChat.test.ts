import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { useMeetingChat } from './useMeetingChat';
import {
  PROTOCOL_VERSION,
  TOPIC_CHAT,
} from '../services/collaborationProtocol';
import { encodePayload } from '../services/collaborationTransport';

describe('useMeetingChat Hook', () => {
  let mockPublishData: ReturnType<typeof vi.fn>;
  let listeners: Record<string, ((...args: any[]) => void)[]>;
  let mockRoom: any;

  beforeEach(() => {
    listeners = {};
    mockPublishData = vi.fn().mockResolvedValue(undefined);

    mockRoom = {
      state: ConnectionState.Connected,
      localParticipant: {
        identity: 'local-user-123',
        name: 'Alice',
        publishData: mockPublishData,
      },
      on: vi.fn((event: string, cb: (...args: any[]) => void) => {
        listeners[event] = listeners[event] || [];
        listeners[event].push(cb);
      }),
      off: vi.fn((event: string, cb: (...args: any[]) => void) => {
        if (listeners[event]) {
          listeners[event] = listeners[event].filter((fn) => fn !== cb);
        }
      }),
    };
  });

  it('UT-CHAT-01: sends message via publishData with reliable: true and adds to local messages', async () => {
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    expect(result.current.canSend).toBe(true);

    let success = false;
    await act(async () => {
      success = await result.current.sendMessage('Hello world');
    });

    expect(success).toBe(true);
    expect(mockPublishData).toHaveBeenCalledTimes(1);

    const [_publishedBytes, options] = mockPublishData.mock.calls[0];
    expect(options).toEqual({ reliable: true, topic: TOPIC_CHAT });

    // Verify local message added
    expect(result.current.messages.length).toBe(1);
    expect(result.current.messages[0].text).toBe('Hello world');
    expect(result.current.messages[0].isLocal).toBe(true);
    expect(result.current.messages[0].status).toBe('sent');
  });

  it('UT-CHAT-02: receives remote message via DataReceived and increments unread count when chat is closed', () => {
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    expect(result.current.isChatOpen).toBe(false);
    expect(result.current.unreadCount).toBe(0);

    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'chat_message',
      id: 'f1e2d3c4-b5a6-4789-8012-3456789abcde',
      text: 'Greetings from Bob',
      timestamp: Date.now(),
    };
    const bytes = encodePayload(remotePayload);

    // Simulate LiveKit DataReceived event from Bob
    const remoteParticipant = {
      identity: 'bob-identity-456',
      name: 'Bob',
    };

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(bytes, remoteParticipant, undefined, TOPIC_CHAT)
      );
    });

    expect(result.current.messages.length).toBe(1);
    expect(result.current.messages[0].text).toBe('Greetings from Bob');
    expect(result.current.messages[0].senderName).toBe('Bob');
    expect(result.current.messages[0].isLocal).toBe(false);
    expect(result.current.unreadCount).toBe(1);
  });

  it('UT-CHAT-03: resets unread count when chat is opened', () => {
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'chat_message',
      id: '12345678-1234-4234-8234-1234567890ab',
      text: 'Message while closed',
      timestamp: Date.now(),
    };

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(encodePayload(remotePayload), { identity: 'bob', name: 'Bob' }, undefined, TOPIC_CHAT)
      );
    });

    expect(result.current.unreadCount).toBe(1);

    act(() => {
      result.current.toggleChat();
    });

    expect(result.current.isChatOpen).toBe(true);
    expect(result.current.unreadCount).toBe(0);
  });

  it('UT-CHAT-04: bounds in-memory message history at 200 messages', async () => {
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    // Push 205 messages with distinct sender identities to test memory cap without triggering rate limiting
    for (let i = 0; i < 205; i++) {
      const remotePayload = {
        version: PROTOCOL_VERSION,
        type: 'chat_message',
        id: crypto.randomUUID(),
        text: `Message ${i}`,
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(remotePayload), { identity: `sender-${i}`, name: `Sender ${i}` }, undefined, TOPIC_CHAT)
        );
      });
    }

    expect(result.current.messages.length).toBe(200);
    expect(result.current.messages[result.current.messages.length - 1].text).toBe('Message 204');
  });

  it('UT-CHAT-05: disallows sending when room is disconnected', async () => {
    mockRoom.state = ConnectionState.Disconnected;
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    expect(result.current.canSend).toBe(false);

    let success = true;
    await act(async () => {
      success = await result.current.sendMessage('Should not send');
    });

    expect(success).toBe(false);
    expect(mockPublishData).not.toHaveBeenCalled();
    expect(result.current.messages.length).toBe(0);
  });

  it('UT-CHAT-06: deduplicates messages with the same ID', () => {
    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const duplicateId = crypto.randomUUID();
    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'chat_message',
      id: duplicateId,
      text: 'Duplicate message',
      timestamp: Date.now(),
    };
    const bytes = encodePayload(remotePayload);

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob', name: 'Bob' }, undefined, TOPIC_CHAT)
      );
      // Send identical packet second time
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob', name: 'Bob' }, undefined, TOPIC_CHAT)
      );
    });

    expect(result.current.messages.length).toBe(1);
  });

  it('UT-CHAT-07: retries failed message preserving original message ID', async () => {
    // 1. Simulate initial transmission failure
    mockPublishData.mockRejectedValueOnce(new Error('Data channel publish timeout'));

    const { result } = renderHook(() =>
      useMeetingChat({ room: mockRoom, localParticipantName: 'Alice' })
    );

    let sent = false;
    await act(async () => {
      sent = await result.current.sendMessage('Important notice');
    });

    expect(sent).toBe(false);
    expect(result.current.messages.length).toBe(1);
    const failedMsg = result.current.messages[0];
    expect(failedMsg.status).toBe('failed');
    const originalId = failedMsg.id;

    // 2. Simulate subsequent successful retry
    mockPublishData.mockResolvedValueOnce(undefined);

    let retried = false;
    await act(async () => {
      retried = await result.current.retryMessage(originalId);
    });

    expect(retried).toBe(true);
    // Crucial: No duplicate message created, exact same message updated
    expect(result.current.messages.length).toBe(1);
    expect(result.current.messages[0].id).toBe(originalId);
    expect(result.current.messages[0].status).toBe('sent');

    // Verify wire payload in retry call preserved original UUID
    const secondCall = mockPublishData.mock.calls[1];
    const wireBytes = secondCall[0];
    const wireDecoded = JSON.parse(new TextDecoder().decode(wireBytes));
    expect(wireDecoded.id).toBe(originalId);
    expect(wireDecoded.text).toBe('Important notice');
  });
});
