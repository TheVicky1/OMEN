import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { HorrorReactionOverlay } from './HorrorReactionOverlay';
import { HORROR_REACTION_META, ALLOWED_EMOJIS } from '../../services/collaborationProtocol';
import type { ActiveReaction } from '../../hooks/useMeetingReactions';

describe('HorrorReactionOverlay (HorrorReactionManager)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  const makeReaction = (emoji: (typeof ALLOWED_EMOJIS)[number]): ActiveReaction => ({
    id: crypto.randomUUID(),
    emoji,
    senderName: 'Bob',
    isLocal: false,
    seed: 12345,
    durationMs: HORROR_REACTION_META[emoji].durationMs,
  });

  it('routes all 6 horror emojis to their dedicated animation components', () => {
    const reactions = ALLOWED_EMOJIS.map(makeReaction);
    render(<HorrorReactionOverlay activeReactions={reactions} enabled={true} intensity="full" />);

    expect(screen.getByTestId('horror-reaction-overlay').className).toContain('pointer-events-none');
    expect(screen.getByTestId('horror-reaction-ghost')).toBeTruthy();
    expect(screen.getByTestId('horror-reaction-skull')).toBeTruthy();
    expect(screen.getByTestId('horror-reaction-zombie')).toBeTruthy();
    expect(screen.getByTestId('horror-reaction-bat')).toBeTruthy();
    expect(screen.getByTestId('horror-reaction-knife')).toBeTruthy();
    expect(screen.getByTestId('horror-reaction-candle')).toBeTruthy();
  });

  it('renders null when enabled is false', () => {
    const reactions = [makeReaction('👻')];
    const { container } = render(
      <HorrorReactionOverlay activeReactions={reactions} enabled={false} intensity="full" />
    );
    expect(container.firstChild).toBeNull();
  });

  it('applies reduced intensity and suppresses Knife stage shake', () => {
    const onShake = vi.fn();
    const reactions = [makeReaction('🔪')];
    render(
      <HorrorReactionOverlay
        activeReactions={reactions}
        enabled={true}
        intensity="reduced"
        onTriggerStageShake={onShake}
      />
    );

    const knife = screen.getByTestId('horror-reaction-knife');
    expect(knife.getAttribute('data-intensity')).toBe('reduced');

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onShake).not.toHaveBeenCalled();
  });

  it('triggers stage shake on Knife impact in full intensity mode', () => {
    const onShake = vi.fn();
    const reactions = [makeReaction('🔪')];
    render(
      <HorrorReactionOverlay
        activeReactions={reactions}
        enabled={true}
        intensity="full"
        onTriggerStageShake={onShake}
      />
    );

    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(onShake).toHaveBeenCalledTimes(1);
  });

  it('cancels requestAnimationFrame loop cleanly when SkullReaction unmounts', () => {
    const mockCtx = {
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      fillStyle: '',
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockCtx as unknown as CanvasRenderingContext2D);
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(4242);
    const cancelSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const { unmount } = render(
      <HorrorReactionOverlay activeReactions={[makeReaction('💀')]} enabled={true} intensity="full" />
    );

    expect(rafSpy).toHaveBeenCalled();
    unmount();
    expect(cancelSpy).toHaveBeenCalledWith(4242);
  });
});

