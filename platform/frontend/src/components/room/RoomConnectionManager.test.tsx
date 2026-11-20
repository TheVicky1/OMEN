import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoomConnectionManager } from './RoomConnectionManager.js';
import { ConnectionState } from 'livekit-client';

let mockConnectionState = ConnectionState.Connected;

vi.mock('@livekit/components-react', () => ({
  useConnectionState: () => mockConnectionState,
}));

describe('RoomConnectionManager (Disconnection & Reconnection UI)', () => {
  it('UT-RCM-01: renders nothing when connected normally', () => {
    mockConnectionState = ConnectionState.Connected;
    const { container } = render(
      <RoomConnectionManager onRejoin={vi.fn()} onExit={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('UT-RCM-02: renders reconnecting banner during network interruption', () => {
    mockConnectionState = ConnectionState.Reconnecting;
    render(<RoomConnectionManager onRejoin={vi.fn()} onExit={vi.fn()} />);

    expect(
      screen.getByText(/Connection interrupted. Reconnecting to LiveKit.../i)
    ).toBeDefined();
  });

  it('UT-RCM-03: renders disconnected overlay and invokes onRejoin and onExit', () => {
    mockConnectionState = ConnectionState.Disconnected;
    const onRejoin = vi.fn();
    const onExit = vi.fn();

    render(<RoomConnectionManager onRejoin={onRejoin} onExit={onExit} />);

    expect(screen.getByText('Disconnected')).toBeDefined();
    expect(
      screen.getByText('Your connection to the meeting was terminated or dropped.')
    ).toBeDefined();

    const rejoinButton = screen.getByRole('button', { name: /Rejoin Meeting/i });
    fireEvent.click(rejoinButton);
    expect(onRejoin).toHaveBeenCalledTimes(1);

    const exitButton = screen.getByRole('button', { name: /Exit to Home/i });
    fireEvent.click(exitButton);
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});

