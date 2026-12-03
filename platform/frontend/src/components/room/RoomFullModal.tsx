import React, { useEffect, useRef } from 'react';
import { Users, AlertCircle, ArrowLeft, RotateCcw, Loader2 } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';
import { playUiSound } from '../../services/uiAudio.js';

export interface RoomFullModalProps {
  isOpen: boolean;
  onRetry: () => void;
  onLeave: () => void;
  isRetrying?: boolean;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export const RoomFullModal: React.FC<RoomFullModalProps> = ({
  isOpen,
  onRetry,
  onLeave,
  isRetrying = false,
  triggerRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Accessible focus trap management (WCAG 2.1 AA)
  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose: onLeave,
  });

  useEffect(() => {
    if (isOpen) {
      playUiSound('disconnectedTone', 0.7, 2000);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn"
      role="presentation"
    >
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="room-full-title"
        aria-describedby="room-full-desc"
        className="w-full max-w-md bg-[#141720]/95 backdrop-blur-xl border border-white/[0.08] rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.7)] p-6 text-neutral-100 flex flex-col items-center text-center space-y-5 focus-visible:outline-none"
        tabIndex={-1}
      >
        {/* Warning Icon Badge */}
        <div className="relative">
          <div className="w-16 h-16 rounded-2xl bg-amber-950/50 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Users className="w-8 h-8" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-red-600 border-2 border-[#141720] flex items-center justify-center text-white">
            <AlertCircle className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Informative Text */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-amber-400">
            Maximum Capacity Reached
          </p>
          <h2 id="room-full-title" className="text-lg font-bold text-white">
            Meeting Room Full
          </h2>
          <p id="room-full-desc" className="text-xs text-neutral-400 leading-relaxed">
            This meeting has reached its maximum capacity of 12 participants. You cannot join at this time.
          </p>
          <p className="text-[11px] text-neutral-500">
            Slots may become available if a participant leaves. You can try again or return to the home screen.
          </p>
        </div>

        {/* Bounded, User-Initiated Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full pt-2">
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className="w-full sm:flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-semibold shadow-md shadow-rose-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            {isRetrying ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking Capacity...</span>
              </>
            ) : (
              <>
                <RotateCcw className="w-4 h-4" />
                <span>Retry Joining</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLeave}
            className="w-full sm:flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-medium border border-zinc-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

