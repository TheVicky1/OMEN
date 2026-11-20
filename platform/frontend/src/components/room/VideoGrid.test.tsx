import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { VideoGrid } from './VideoGrid.js';
import { Track } from 'livekit-client';
import * as componentsReact from '@livekit/components-react';

vi.mock('@livekit/components-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    useTracks: vi.fn(),
    VideoTrack: vi.fn(() => <div data-testid="video-track" />),
    useIsSpeaking: vi.fn(() => false),
    useConnectionQualityIndicator: vi.fn(() => ({
      className: 'lk-connection-quality',
      quality: 'excellent',
    })),
  };
});

describe('VideoGrid Component (TASK-503: Audio-Only Placeholder Representation)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('queries useTracks with camera withPlaceholder: true', () => {
    vi.spyOn(componentsReact, 'useTracks').mockReturnValue([]);

    render(<VideoGrid />);

    expect(componentsReact.useTracks).toHaveBeenCalledWith(
      [
        { source: Track.Source.Camera, withPlaceholder: true },
        { source: Track.Source.ScreenShare, withPlaceholder: false },
      ],
      { onlySubscribed: false }
    );
  });

  it('renders participant tile for audio-only participant (placeholder track)', () => {
    const mockAudioOnlyTrack: any = {
      participant: {
        identity: 'audio-only-user',
        name: 'Alice Audio',
        isLocal: false,
        isMicrophoneEnabled: true,
      },
      source: Track.Source.Camera,
      publication: undefined, // placeholder: no video publication
    };

    vi.spyOn(componentsReact, 'useTracks').mockReturnValue([mockAudioOnlyTrack]);

    render(<VideoGrid />);

    // Should NOT render empty stage fallback
    expect(screen.queryByText(/Waiting for video stream/)).toBeNull();

    // Should render participant tile with initials and name
    expect(screen.getByText('A')).toBeDefined();
    expect(screen.getByText(/Alice Audio/)).toBeDefined();
    expect(screen.getByText('Camera off')).toBeDefined();
  });

  it('displays empty state only when zero camera tracks/placeholders exist', () => {
    vi.spyOn(componentsReact, 'useTracks').mockReturnValue([]);

    render(<VideoGrid />);

    expect(screen.getByText(/Waiting for video stream or participants.../)).toBeDefined();
  });
});

