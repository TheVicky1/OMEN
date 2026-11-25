import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { ConnectionState, RoomEvent } from 'livekit-client';
import { useMeetingReactions, MAX_ACTIVE_REACTIONS, LOCAL_COOLDOWN_MS } from './useMeetingReactions';
import {
  PROTOCOL_VERSION,
  TOPIC_REACTION,
  HORROR_REACTION_META,
} from '../services/collaborationProtocol';
import { encodePayload } from '../services/collaborationTransport';

describe('useMeetingReactions Hook (Horror Emoji Lifecycle)', () => {
  let mockPublishData: ReturnType<typeof vi.fn>;
  let listeners: Record<string, ((...args: any[]) => void)[]>;
  let mockRoom: any;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-25T02:00:00Z'));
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

  it('UT-RXN-01: publishes horror reaction with reliable: false and adds to active reactions immediately', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    expect(result.current.activeReactions.length).toBe(0);

    await act(async () => {
      await result.current.sendReaction('👻');
    });

    expect(mockPublishData).toHaveBeenCalledTimes(1);
    const [_publishedBytes, options] = mockPublishData.mock.calls[0];
    expect(options).toEqual({ reliable: false, topic: TOPIC_REACTION });

    expect(result.current.activeReactions.length).toBe(1);
    expect(result.current.activeReactions[0].emoji).toBe('👻');
    expect(result.current.activeReactions[0].isLocal).toBe(true);
    expect(result.current.activeReactions[0].senderName).toBe('Alice');
    expect(result.current.activeReactions[0].durationMs).toBe(HORROR_REACTION_META['👻'].durationMs);
  });

  it('UT-RXN-02: receives remote reaction immediately even with skewed device timestamp (clock-skew immunity)', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    // Sender clock is 10 minutes behind receiver clock
    const skewedTimestamp = Date.now() - 10 * 60 * 1000;
    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: crypto.randomUUID(),
      emoji: '💀',
      timestamp: skewedTimestamp,
    };
    const bytes = encodePayload(remotePayload);

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(bytes, { identity: 'bob-id', name: 'Bob' }, undefined, TOPIC_REACTION)
      );
    });

    expect(result.current.activeReactions.length).toBe(1);
    expect(result.current.activeReactions[0].emoji).toBe('💀');
    expect(result.current.activeReactions[0].senderName).toBe('Bob');
    expect(result.current.activeReactions[0].isLocal).toBe(false);
  });

  it('UT-RXN-03: automatically removes reaction after its specific durationMs', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    // Knife duration = 3200ms
    await act(async () => {
      await result.current.sendReaction('🔪');
    });

    expect(result.current.activeReactions.length).toBe(1);

    act(() => {
      vi.advanceTimersByTime(3100);
    });
    expect(result.current.activeReactions.length).toBe(1);

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current.activeReactions.length).toBe(0);
  });

  it('UT-RXN-04: enforces MAX_ACTIVE_REACTIONS=6 via deterministic FIFO oldest-eviction and cancels evicted timer', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      const id = crypto.randomUUID();
      ids.push(id);
      const remotePayload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id,
        emoji: i % 2 === 0 ? '🦇' : '🕯️',
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(remotePayload), { identity: `user-${i}`, name: `User ${i}` }, undefined, TOPIC_REACTION)
        );
      });
    }

    // Strict cap of 6 active animations
    expect(result.current.activeReactions.length).toBe(MAX_ACTIVE_REACTIONS);
    // Oldest 2 (ids[0], ids[1]) were evicted; ids[2..7] remain
    expect(result.current.activeReactions.map((r) => r.id)).toEqual(ids.slice(2));
    // Only 6 active removal timers exist (evicted timers cancelled)
    expect(vi.getTimerCount()).toBe(MAX_ACTIVE_REACTIONS);
  });

  it('UT-RXN-05: enforces 1-second local cooldown without blocking remote incoming reactions', async () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    await act(async () => {
      await result.current.sendReaction('👻');
    });
    expect(result.current.isCooldownActive).toBe(true);
    expect(mockPublishData).toHaveBeenCalledTimes(1);

    // Attempt immediate spam click during cooldown -> ignored
    await act(async () => {
      await result.current.sendReaction('💀');
    });
    expect(mockPublishData).toHaveBeenCalledTimes(1);
    expect(result.current.activeReactions.length).toBe(1);

    // Incoming remote reaction still admitted during local cooldown
    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: crypto.randomUUID(),
      emoji: '🧟',
      timestamp: Date.now(),
    };
    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) =>
        fn(encodePayload(remotePayload), { identity: 'bob', name: 'Bob' }, undefined, TOPIC_REACTION)
      );
    });
    expect(result.current.activeReactions.length).toBe(2);

    // Advance past 1000ms cooldown
    act(() => {
      vi.advanceTimersByTime(LOCAL_COOLDOWN_MS);
    });
    expect(result.current.isCooldownActive).toBe(false);

    await act(async () => {
      await result.current.sendReaction('💀');
    });
    expect(mockPublishData).toHaveBeenCalledTimes(2);
  });

  it('UT-RXN-06: rate-limits remote floods to 2 reactions per second per participant', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    for (let i = 0; i < 5; i++) {
      const payload = {
        version: PROTOCOL_VERSION,
        type: 'emoji_reaction',
        id: crypto.randomUUID(),
        emoji: '🦇',
        timestamp: Date.now(),
      };
      act(() => {
        const dataListeners = listeners[RoomEvent.DataReceived] || [];
        dataListeners.forEach((fn) =>
          fn(encodePayload(payload), { identity: 'spammer', name: 'Spammer' }, undefined, TOPIC_REACTION)
        );
      });
    }

    expect(result.current.activeReactions.length).toBe(2);
  });

  it('UT-RXN-07: discards local echo and deduplicates identical IDs', () => {
    const { result } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    const dupId = crypto.randomUUID();
    const remotePayload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: dupId,
      emoji: '🕯️',
      timestamp: Date.now(),
    };
    const echoPayload = {
      version: PROTOCOL_VERSION,
      type: 'emoji_reaction',
      id: crypto.randomUUID(),
      emoji: '👻',
      timestamp: Date.now(),
    };

    act(() => {
      const dataListeners = listeners[RoomEvent.DataReceived] || [];
      dataListeners.forEach((fn) => {
        // Local echo
        fn(encodePayload(echoPayload), { identity: 'local-user-123', name: 'Alice' }, undefined, TOPIC_REACTION);
        // Duplicate remote
        fn(encodePayload(remotePayload), { identity: 'bob', name: 'Bob' }, undefined, TOPIC_REACTION);
        fn(encodePayload(remotePayload), { identity: 'bob', name: 'Bob' }, undefined, TOPIC_REACTION);
      });
    });

    expect(result.current.activeReactions.length).toBe(1);
    expect(result.current.activeReactions[0].id).toBe(dupId);
  });

  it('UT-RXN-08: cleans up pending timers on unmount without errors', async () => {
    const { result, unmount } = renderHook(() =>
      useMeetingReactions({ room: mockRoom, localParticipantName: 'Alice' })
    );

    await act(async () => {
      await result.current.sendReaction('🧟');
    });

    unmount();

    expect(() => {
      act(() => {
        vi.advanceTimersByTime(6000);
      });
    }).not.toThrow();
  });
});
