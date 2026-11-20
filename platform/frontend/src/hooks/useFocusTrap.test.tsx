import { useRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useFocusTrap } from './useFocusTrap.js';

interface TestModalProps {
  isOpen: boolean;
  onClose?: () => void;
}

function TestModal({ isOpen, onClose }: TestModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  return (
    <div>
      <button ref={triggerRef} data-testid="trigger-btn">
        Open Trigger
      </button>

      {isOpen && (
        <div ref={containerRef} data-testid="modal-container" role="dialog">
          <input data-testid="input-first" type="text" placeholder="First Input" />
          <button data-testid="btn-middle">Middle Action</button>
          <button data-testid="btn-close" onClick={onClose}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}

describe('useFocusTrap Hook', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('automatically focuses the first focusable element when opened', () => {
    render(<TestModal isOpen={true} />);

    const firstInput = screen.getByTestId('input-first');
    expect(document.activeElement).toBe(firstInput);
  });

  it('traps Tab navigation from last element back to first', () => {
    render(<TestModal isOpen={true} />);

    const firstInput = screen.getByTestId('input-first');
    const closeBtn = screen.getByTestId('btn-close');

    closeBtn.focus();
    expect(document.activeElement).toBe(closeBtn);

    // Press Tab on the last element
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).toBe(firstInput);
  });

  it('traps Shift+Tab navigation from first element back to last', () => {
    render(<TestModal isOpen={true} />);

    const firstInput = screen.getByTestId('input-first');
    const closeBtn = screen.getByTestId('btn-close');

    firstInput.focus();
    expect(document.activeElement).toBe(firstInput);

    // Press Shift+Tab on the first element
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(closeBtn);
  });

  it('calls onClose when Escape key is pressed', () => {
    const onCloseSpy = vi.fn();
    render(<TestModal isOpen={true} onClose={onCloseSpy} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onCloseSpy).toHaveBeenCalledTimes(1);
  });

  it('restores focus to trigger when modal unmounts', () => {
    const { rerender } = render(<TestModal isOpen={false} />);
    const triggerBtn = screen.getByTestId('trigger-btn');
    triggerBtn.focus();
    expect(document.activeElement).toBe(triggerBtn);

    rerender(<TestModal isOpen={true} />);
    expect(document.activeElement).toBe(screen.getByTestId('input-first'));

    rerender(<TestModal isOpen={false} />);
    expect(document.activeElement).toBe(triggerBtn);
  });
});
