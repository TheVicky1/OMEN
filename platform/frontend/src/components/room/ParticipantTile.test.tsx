import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticipantTile, ConnectionQualityBadge } from './ParticipantTile.js';
import { Track, ConnectionQuality } from 'livekit-client';
import type { TrackReferenceOrPlaceholder } from '@livekit/components-react';

// Mock @livekit/components-react hooks and components
vi.mock('@livekit/components-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    VideoTrack: vi.fn(({ className }: { className?: string }) => (
      <div data-testid="video-track" className={className} />
    )),
    useIsSpeaking: vi.fn((participant) => Boolean(participant?._mockSpeaking)),
    useConnectionQualityIndicator: vi.fn(({ participant }) => ({
      className: 'lk-connection-quality',
      quality: participant?._mockQuality || ConnectionQuality.Unknown,
    })),
  };
});

describe('ParticipantTile Component (TASK-503 & TASK-504)', () => {
  it('renders active video track when camera publication is active and unmuted', () => {
    const mockParticipant: any = {
      identity: 'alice-id',
      name: 'Alice',
      isLocal: false,
      isMicrophoneEnabled: true,
      _mockQuality: ConnectionQuality.Excellent,
    };

    const mockTrackRef: TrackReferenceOrPlaceholder = {
      participant: mockParticipant,
      source: Track.Source.Camera,
      publication: {
        track: {} as any,
        isMuted: false,
      } as any,
    };

    render(<ParticipantTile trackRef={mockTrackRef} />);

    expect(screen.getByTestId('video-track')).toBeDefined();
    expect(screen.getByText(/Alice/)).toBeDefined();
  });

  it('renders avatar fallback with initials when participant is audio-only (camera off/placeholder)', () => {
    const mockParticipant: any = {
      identity: 'bob-id',
      name: 'Bob',
      isLocal: false,
      isMicrophoneEnabled: false,
      _mockQuality: ConnectionQuality.Good,
    };

    // Placeholder track reference without published video
    const mockTrackRef: TrackReferenceOrPlaceholder = {
      participant: mockParticipant,
      source: Track.Source.Camera,
      publication: undefined,
    };

    render(<ParticipantTile trackRef={mockTrackRef} />);

    // VideoTrack should not be rendered
    expect(screen.queryByTestId('video-track')).toBeNull();

    // Initials avatar and Camera off badge rendered
    expect(screen.getByText('B')).toBeDefined();
    expect(screen.getByText('Camera off')).toBeDefined();
    expect(screen.getByText(/Bob/)).toBeDefined();
  });

  it('renders active speaker border glow when participant is speaking', () => {
    const mockParticipant: any = {
      identity: 'charlie-id',
      name: 'Charlie',
      isLocal: false,
      isMicrophoneEnabled: true,
      _mockSpeaking: true,
      _mockQuality: ConnectionQuality.Excellent,
    };

    const mockTrackRef: TrackReferenceOrPlaceholder = {
      participant: mockParticipant,
      source: Track.Source.Camera,
      publication: undefined,
    };

    const { container } = render(<ParticipantTile trackRef={mockTrackRef} />);

    expect(screen.getByText('Speaking')).toBeDefined();
    expect((container.firstChild as HTMLElement).className).toContain('border-emerald-500');
  });
});

describe('ConnectionQualityBadge (TASK-504)', () => {
  it('renders Excellent quality indicator with accurate server-uplink tooltip', () => {
    const mockParticipant: any = {
      identity: 'p1',
      name: 'Alice',
      isLocal: true,
      _mockQuality: ConnectionQuality.Excellent,
    };

    render(<ConnectionQualityBadge participant={mockParticipant} />);

    const badge = screen.getByLabelText('Your connection to server: Excellent');
    expect(badge).toBeDefined();
    expect(badge.getAttribute('title')).toBe('Your connection to server: Excellent');
  });

  it('renders Good quality indicator for remote participant', () => {
    const mockParticipant: any = {
      identity: 'p2',
      name: 'Bob',
      isLocal: false,
      _mockQuality: ConnectionQuality.Good,
    };

    render(<ConnectionQualityBadge participant={mockParticipant} />);

    const badge = screen.getByLabelText("Bob's connection to server: Good");
    expect(badge).toBeDefined();
    expect(badge.getAttribute('title')).toBe("Bob's connection to server: Good");
  });

  it('renders Poor quality indicator with warning class', () => {
    const mockParticipant: any = {
      identity: 'p3',
      name: 'Charlie',
      isLocal: false,
      _mockQuality: ConnectionQuality.Poor,
    };

    render(<ConnectionQualityBadge participant={mockParticipant} />);

    const badge = screen.getByLabelText("Charlie's connection to server: Poor");
    expect(badge).toBeDefined();
    expect(badge.className).toContain('bg-rose-950/60');
  });

  it('renders Unknown quality indicator in muted state during connection warmup', () => {
    const mockParticipant: any = {
      identity: 'p4',
      name: 'Dana',
      isLocal: false,
      _mockQuality: ConnectionQuality.Unknown,
    };

    render(<ConnectionQualityBadge participant={mockParticipant} />);

    const badge = screen.getByLabelText("Dana's connection to server: Connecting...");
    expect(badge).toBeDefined();
  });
});
