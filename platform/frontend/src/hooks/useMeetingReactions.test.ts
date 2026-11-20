import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { useMeetingReactions } from './useMeetingReactions';
import {
  PROTOCOL_VERSION,
  TOPIC_REACTION,
} from '../services/collaborationProtocol';
import { encodePayload } from '../services/collaborationTransport';

describe('useMeetingReactions Hook', () => {
  let mockPublishData: ReturnType<typeof vi.fn>;
  let listeners: Record<string, ((...args: any[]) => void)[]>;
  let mockRoom: any;

  beforeEach(() => {
    vi.useFakeTimers();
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

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('UT-RXN-01: publishes reaction with reliable: false and adds to active reactions', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    expect(result.current.activeReactions.length).toBe(0);

    await act(async () => {
      await result.current.sendReaction('🎉');
    });

    expect(mockPublishData).toHaveBeenCalledTimes(1);
    const [_publishedBytes, options] = mockPublishData.mock.calls[0];
    expect(options).toEqual({ reliable: false, topic: TOPIC_REACTION });

    expect(result.current.activeReactions.length).toBe(1);
    expect(result.current.activeReactions[0].emoji).toBe('🎉');
    expect(result.current.activeReactions[0].isLocal).toBe(true);
    expect(result.current.activeReactions[0].senderName).toBe('Alice');
  });

  it('UT-RXN-02: receives remote reaction and adds to floating queue', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: crypto.randomUUID(),
      emoji: '👍',
      timestamp: Date.now(),
    };
    const bytes = encodePayload(remotePayload);

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob-id', name: 'Bob' }, undefined, TOPIC_REACTION)
      );
    });

    expect(result.current.activeReactions.length).toBe(1);
    expect(result.current.activeReactions[0].emoji).toBe('👍');
    expect(result.current.activeReactions[0].senderName).toBe('Bob');
    expect(result.current.activeReactions[0].isLocal).toBe(false);
  });

  it('UT-RXN-03: automatically removes reaction after 3.5 seconds', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    await act(async () => {
      await result.current.sendReaction('❤️');
    });

    expect(result.current.activeReactions.length).toBe(1);

    // Fast-forward 3.4 seconds (still active)
    act(() => {
      vi.advanceTimersByTime(3400);
    });
    expect(result.current.activeReactions.length).toBe(1);

    // Fast-forward remaining 100ms to reach 3.5s
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.activeReactions.length).toBe(0);
  });

  it('UT-RXN-04: caps active reactions at 30 simultaneous elements', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    // Add 35 reactions rapidly
    for (let i = 0; i < 35; i++) {
      const remotePayload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id: crypto.randomUUID(),
        emoji: '😂',
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(remotePayload), { identity: `user-${i}`, name: `User ${i}` }, undefined, TOPIC_REACTION)
        );
      });
    }

    // Should strictly not exceed 30
    expect(result.current.activeReactions.length).toBe(30);
  });

  it('UT-RXN-05: cleans up pending timers on unmount without errors', async () => {
    const { result, unmount } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    await act(async () => {
      await result.current.sendReaction('😮');
    });

    expect(result.current.activeReactions.length).toBe(1);

    // Unmount
    unmount();

    // Advance timers after unmount; should not throw or cause state update on unmounted component
    expect(() => {
      act(() => {
        vi.advanceTimersByTime(5000);
      });
    }).not.toThrow();
  });

  it('UT-RXN-06: deduplicates incoming reactions with identical IDs', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const duplicateId = crypto.randomUUID();
    const payload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: duplicateId,
      emoji: '🎉',
      timestamp: Date.now(),
    };
    const bytes = encodePayload(payload);

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      // Dispatch twice with same ID
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob', name: 'Bob' }, undefined, TOPIC_REACTION)
      );
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob', name: 'Bob' }, undefined, TOPIC_REACTION)
      );
    });

    expect(result.current.activeReactions.length).toBe(1);
  });

  it('UT-RXN-07: does not create timers for dropped excess reactions beyond the 30-element cap', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    // Fill to 30 reactions
    for (let i = 0; i < 30; i++) {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id: crypto.randomUUID(),
        emoji: '👍',
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(payload), { identity: `user-${i}`, name: `User ${i}` }, undefined, TOPIC_REACTION)
        );
      });
    }

    expect(result.current.activeReactions.length).toBe(30);
    const timersAt30 = vi.getTimerCount();
    expect(timersAt30).toBe(30);

    // Attempt to push 10 more excess reactions
    for (let i = 30; i < 40; i++) {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id: crypto.randomUUID(),
        emoji: '👍',
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(payload), { identity: `user-${i}`, name: `User ${i}` }, undefined, TOPIC_REACTION)
        );
      });
    }

    // Still exactly 30 active reactions
    expect(result.current.activeReactions.length).toBe(30);
    // Crucial: No extra timers created for dropped reactions!
    expect(vi.getTimerCount()).toBe(30);
  });
});
