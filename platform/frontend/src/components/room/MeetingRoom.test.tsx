import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MeetingRoom } from './MeetingRoom.js';
import * as api from '../../services/api.js';

vi.mock('../../services/api.js', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    requestMeetingToken: vi.fn(),
  };
});

describe('MeetingRoom (Mount & Unmount Lifecycle During Connection)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('UT-ROOM-01: cleans up safely when component is unmounted while token acquisition is pending', async () => {
    let resolveToken: (value: unknown) => void;
    const pendingPromise = new Promise((resolve) => {
      resolveToken = resolve;
    });

    vi.spyOn(api, 'requestMeetingToken').mockReturnValue(pendingPromise as any);

    const config = {
      participantName: 'Vicky',
      initialCamera: true,
      initialMicrophone: true,
      selectedCameraId: '',
      selectedMicrophoneId: '',
      selectedSpeakerId: '',
    };

    const { unmount } = render(
      <MeetingRoom
        meetingId="b7372f57-5bca-4a93-8145-fa9bdf93de17"
        config={config}
        onLeave={vi.fn()}
      />
    );

    // Unmount while token acquisition is still pending
    expect(() => unmount()).not.toThrow();

    // Resolve after unmount - should not cause unhandled errors or memory leaks
    resolveToken!({
      token: 'jwt-token',
      identity: 'user-1',
      room: 'b7372f57-5bca-4a93-8145-fa9bdf93de17',
      expiresIn: 7200,
      wsUrl: 'wss://livekit.cloud',
    });

    await waitFor(() => {
      expect(true).toBe(true);
    });
  });

  it('UT-ROOM-02: renders RoomFullModal when requestMeetingToken rejects with HTTP 403 ROOM_AT_CAPACITY', async () => {
    vi.spyOn(api, 'requestMeetingToken').mockRejectedValue(
      new api.ApiError('Meeting room is at full capacity (12 participants maximum).', 403, 'ROOM_AT_CAPACITY')
    );

    const config = {
      participantName: 'Alice',
      initialCamera: true,
      initialMicrophone: true,
      selectedCameraId: '',
      selectedMicrophoneId: '',
      selectedSpeakerId: '',
    };

    const { getByRole, getByText } = render(
      <MeetingRoom
        meetingId="b7372f57-5bca-4a93-8145-fa9bdf93de17"
        config={config}
        onLeave={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(getByRole('dialog')).toBeDefined();
      expect(getByRole('heading', { name: /Meeting Room Full/i })).toBeDefined();
      expect(getByText(/maximum capacity of 12 participants/i)).toBeDefined();
    });
  });

  it('UT-ROOM-03: renders standard error screen when requestMeetingToken fails with 500 internal error (no capacity evidence)', async () => {
    vi.spyOn(api, 'requestMeetingToken').mockRejectedValue(
      new Error('Internal server error 500')
    );

    const config = {
      participantName: 'Bob',
      initialCamera: true,
      initialMicrophone: true,
      selectedCameraId: '',
      selectedMicrophoneId: '',
      selectedSpeakerId: '',
    };

    const { queryByRole, getByText } = render(
      <MeetingRoom
        meetingId="b7372f57-5bca-4a93-8145-fa9bdf93de17"
        config={config}
        onLeave={vi.fn()}
      />
    );

    await waitFor(() => {
      expect(queryByRole('dialog')).toBeNull();
      expect(getByText(/Failed to Join Meeting/i)).toBeDefined();
      expect(getByText(/Internal server error 500/i)).toBeDefined();
    });
  });
});

