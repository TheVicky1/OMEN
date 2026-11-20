import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RoomFullModal } from './RoomFullModal.js';

describe('RoomFullModal Component (TASK-506)', () => {
  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <RoomFullModal
        isOpen={false}
        onRetry={vi.fn()}
        onLeave={vi.fn()}
      />
    );

    expect(container.firstChild).toBeNull();
  });

  it('renders accessible dialog with 12-participant capacity message when isOpen is true', () => {
    render(
      <RoomFullModal
        isOpen={true}
        onRetry={vi.fn()}
        onLeave={vi.fn()}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeDefined();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByRole('heading', { name: /Meeting Room Full/i })).toBeDefined();
    expect(screen.getByText(/maximum capacity of 12 participants/i)).toBeDefined();
    expect(screen.getByRole('button', { name: /Retry Joining/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /Return to Home/i })).toBeDefined();
  });

  it('triggers onRetry when "Retry Joining" button is clicked', () => {
    const handleRetry = vi.fn();
    render(
      <RoomFullModal
        isOpen={true}
        onRetry={handleRetry}
        onLeave={vi.fn()}
      />
    );

    const retryBtn = screen.getByRole('button', { name: /Retry Joining/i });
    fireEvent.click(retryBtn);

    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('renders loading spinner and disables retry button when isRetrying is true', () => {
    const handleRetry = vi.fn();
    render(
      <RoomFullModal
        isOpen={true}
        onRetry={handleRetry}
        onLeave={vi.fn()}
        isRetrying={true}
      />
    );

    const retryBtn = screen.getByRole('button', { name: /Checking Capacity.../i });
    expect(retryBtn.getAttribute('disabled')).toBeDefined();
    fireEvent.click(retryBtn);

    expect(handleRetry).not.toHaveBeenCalled();
  });

  it('triggers onLeave when "Return to Home" button is clicked or Escape key is pressed', () => {
    const handleLeave = vi.fn();
    render(
      <RoomFullModal
        isOpen={true}
        onRetry={vi.fn()}
        onLeave={handleLeave}
      />
    );

    const leaveBtn = screen.getByRole('button', { name: /Return to Home/i });
    fireEvent.click(leaveBtn);
    expect(handleLeave).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(handleLeave).toHaveBeenCalledTimes(2);
  });
});

