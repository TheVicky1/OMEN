import { useEffect, type RefObject } from 'react';

export interface UseFocusTrapOptions {
  isOpen: boolean;
  containerRef: RefObject<HTMLElement | null>;
  triggerRef?: RefObject<HTMLElement | null>;
  onClose?: () => void;
  autoFocus?: boolean;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]):not([aria-hidden="true"]), ' +
  '[href]:not([disabled]):not([aria-hidden="true"]), ' +
  'input:not([disabled]):not([type="hidden"]):not([aria-hidden="true"]), ' +
  'select:not([disabled]):not([aria-hidden="true"]), ' +
  'textarea:not([disabled]):not([aria-hidden="true"]), ' +
  '[tabindex]:not([tabindex="-1"]):not([disabled]):not([aria-hidden="true"])';

/**
 * Hook providing WCAG-compliant keyboard focus trapping for modal dialogs and slide-over drawers.
 * Traps Tab and Shift+Tab navigation within the container, dismisses on Escape, and restores
 * focus to the trigger element when closed.
 */
export function useFocusTrap({
  isOpen,
  containerRef,
  triggerRef,
  onClose,
  autoFocus = true,
}: UseFocusTrapOptions): void {
  useEffect(() => {
    if (!isOpen || !containerRef.current) {
      return;
    }

    const container = containerRef.current;
    const previouslyActive = (document.activeElement as HTMLElement) || triggerRef?.current;

    // Find all eligible focusable elements
    const getFocusable = (): HTMLElement[] => {
      if (!container) return [];
      return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
        // Element must not be hidden via attribute or inline style
        if (el.hasAttribute('hidden') || el.style.display === 'none' || el.style.visibility === 'hidden') {
          return false;
        }
        // In real browsers with CSS layout engines, offsetParent is null when an element or ancestor is hidden.
        // In jsdom/testing environments, offsetParent is always null and dimensions are 0.
        // If dimensions or offsetParent are present, verify visibility. Otherwise in jsdom, treat as visible.
        const hasLayout = typeof el.offsetWidth === 'number' && (el.offsetWidth > 0 || el.offsetHeight > 0);
        if (el.offsetParent !== null || hasLayout || el === document.activeElement) {
          return true;
        }
        // Fallback for jsdom where layout engine is absent
        const isJsdom = typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent);
        return isJsdom || el.offsetParent === null;
      });
    };

    // Auto-focus first focusable element or one marked with data-autofocus
    if (autoFocus) {
      const focusables = getFocusable();
      const explicitAuto = container.querySelector<HTMLElement>('[data-autofocus]');
      if (explicitAuto && typeof explicitAuto.focus === 'function') {
        explicitAuto.focus();
      } else if (focusables.length > 0 && typeof focusables[0].focus === 'function') {
        focusables[0].focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Escape key dismissal
      if (e.key === 'Escape' && onClose) {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }

      // 2. Tab key trapping
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey) {
          // Shift + Tab: Wrap from first to last
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          // Tab: Wrap from last to first
          if (document.activeElement === last || !container.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      // Restore focus to previous element or triggering control
      if (previouslyActive && typeof previouslyActive.focus === 'function') {
        previouslyActive.focus();
      }
    };
  }, [isOpen, containerRef, triggerRef, onClose, autoFocus]);
}
