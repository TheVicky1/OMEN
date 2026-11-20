import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DeviceSettingsModal } from './DeviceSettingsModal.js';

const mockSwitchActiveDevice = vi.fn();
const mockRoom = {
  switchActiveDevice: mockSwitchActiveDevice,
};

vi.mock('@livekit/components-react', () => ({
  useRoomContext: () => mockRoom,
}));

vi.mock('../../hooks/useAudioOutputSupport.js', () => ({
  useAudioOutputSupport: () => true,
}));

describe('DeviceSettingsModal (Rollback & Dynamic Hardware Events)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('UT-SET-01: rolls back camera selection and shows alert when switchActiveDevice fails', async () => {
    mockSwitchActiveDevice.mockRejectedValueOnce(new Error('Device in use by another app'));

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'videoinput', deviceId: 'cam-builtin', label: 'Built-in Cam' },
          { kind: 'videoinput', deviceId: 'cam-usb', label: 'USB Webcam' },
        ]),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    render(<DeviceSettingsModal isOpen={true} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('USB Webcam')).toBeDefined();
    });

    const select = screen.getAllByRole('combobox')[0]; // Camera select
    fireEvent.change(select, { target: { value: 'cam-usb' } });

    await waitFor(() => {
      expect(
        screen.getByText(/Failed to switch camera. Reverted to previous device./i)
      ).toBeDefined();
    });
  });

  it('UT-SET-02: updates device options dynamically when devicechange event is received', async () => {
    let deviceChangeHandler: (() => void) | null = null;
    const mockAddListener = vi.fn().mockImplementation((event, handler) => {
      if (event === 'devicechange') {
        deviceChangeHandler = handler;
      }
    });

    let mockDevices = [
      { kind: 'videoinput', deviceId: 'cam-1', label: 'Camera 1' },
    ];

    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        enumerateDevices: vi.fn().mockImplementation(() => Promise.resolve(mockDevices)),
        addEventListener: mockAddListener,
        removeEventListener: vi.fn(),
      },
      writable: true,
      configurable: true,
    });

    render(<DeviceSettingsModal isOpen={true} onClose={vi.fn()} />);

    await waitFor(() => {
      expect(screen.getByText('Camera 1')).toBeDefined();
    });

    // Simulate device unplugged during call
    mockDevices = [];
    deviceChangeHandler!();

    await waitFor(() => {
      expect(screen.queryByText('Camera 1')).toBeNull();
    });
  });
});

