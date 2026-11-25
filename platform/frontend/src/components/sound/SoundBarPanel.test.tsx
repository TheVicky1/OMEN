import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SoundBarPanel } from './SoundBarPanel';

describe('SoundBarPanel', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    activeSounds: [],
    autoplayBlocked: false,
    unavailableSoundIds: [],
    masterVolume: 0.8,
    muted: false,
    canBroadcast: true,
    isCooldownActive: false,
    lastError: null,
    onSetMasterVolume: vi.fn(),
    onToggleMute: vi.fn(),
    onUnlockAudio: vi.fn(),
    onPreviewSound: vi.fn(),
    onBroadcastSound: vi.fn(),
    onStopAll: vi.fn(),
    onClearError: vi.fn(),
  };

  it('renders categories, sound cards, Preview and Play for Room actions', () => {
    render(<SoundBarPanel {...defaultProps} />);

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Ghost & Paranormal' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Preview Phantom Whisper privately' }));
    expect(defaultProps.onPreviewSound).toHaveBeenCalledWith('ghost-whisper');

    fireEvent.click(screen.getByRole('button', { name: 'Play Phantom Whisper for everyone' }));
    expect(defaultProps.onBroadcastSound).toHaveBeenCalledWith('ghost-whisper');
  });

  it('renders Enable OMEN Audio banner when autoplayBlocked is true', () => {
    render(<SoundBarPanel {...defaultProps} autoplayBlocked={true} />);

    const unlockBtn = screen.getByRole('button', { name: 'Enable OMEN Audio' });
    fireEvent.click(unlockBtn);
    expect(defaultProps.onUnlockAudio).toHaveBeenCalledTimes(1);
  });

  it('shows Audio asset pending state and disables broadcast for unavailable sounds', () => {
    render(<SoundBarPanel {...defaultProps} unavailableSoundIds={['ghost-whisper']} />);

    expect(screen.getByText('Audio asset pending')).toBeTruthy();
    const broadcastBtn = screen.getByRole('button', {
      name: 'Play Phantom Whisper for everyone',
    }) as HTMLButtonElement;
    expect(broadcastBtn.disabled).toBe(true);
  });

  it('filters by category and triggers Stop All when sounds are active', () => {
    render(
      <SoundBarPanel
        {...defaultProps}
        activeSounds={[
          {
            instanceId: '1',
            soundId: 'ghost-whisper',
            kind: 'sfx',
            mode: 'preview',
            startedAt: Date.now(),
          },
        ]}
      />
    );

    const stopBtn = screen.getByRole('button', { name: 'Stop all playing OMEN sounds' });
    fireEvent.click(stopBtn);
    expect(defaultProps.onStopAll).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('tab', { name: 'Jump Scares' }));
    expect(screen.queryByTestId('sound-card-ghost-whisper')).toBeNull();
    expect(screen.getByTestId('sound-card-jumpscare-stinger')).toBeTruthy();
  });
});

