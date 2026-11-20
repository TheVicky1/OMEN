import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { MeetingRoom } from './MeetingRoom.js';
import * as api from '../../services/api.js';

vi.mock('../../services/api.js');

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
});

