import { useState, lazy, Suspense, type FormEvent } from 'react';
import { ArrowRight, Calendar, Video } from 'lucide-react';
import { extractMeetingId } from '../../utils/uuid.js';
import { HorrorBackdrop, OmenWordmark, CornerSpiderWeb } from '../common/HorrorBackdrop.js';
import { playUiSound, stopUiHoverSound } from '../../services/uiAudio.js';

const ScheduleMeetingModal = lazy(() =>
  import('../schedule/ScheduleMeetingModal.js').then((m) => ({ default: m.ScheduleMeetingModal }))
);

interface HomeViewProps {
  onStartInstantMeeting: () => void;
  onJoinMeeting: (meetingId: string) => void;
}

export function HomeView({ onStartInstantMeeting, onJoinMeeting }: HomeViewProps) {
  const [meetingInput, setMeetingInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const handleJoinSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const extractedId = extractMeetingId(meetingInput);
    if (!extractedId) {
      playUiSound('error', 0.78);
      setError('Please enter a valid meeting code or link (UUID v4).');
      return;
    }

    playUiSound('joinLock', 0.82);
    onJoinMeeting(extractedId);
  };

  return (
    <div className="min-h-screen bg-[#030204] text-[#f3f4f6] flex flex-col justify-between px-6 py-6 sm:px-10 relative overflow-hidden selection:bg-[#dc2626] selection:text-white">
      <HorrorBackdrop />

      {/* ── Top Header ── */}
      <header className="relative z-20 max-w-5xl w-full mx-auto flex items-center justify-between py-3">
        <OmenWordmark height={24} />
        <span className="text-[11px] font-mono uppercase tracking-[0.24em] text-neutral-500">
          Ephemeral Rooms
        </span>
      </header>

      {/* ── Editorial Split Stage ── */}
      <main className="relative z-20 max-w-5xl w-full mx-auto my-auto py-10 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-center">
        {/* Left: Editorial Hero Copy & Primary Actions */}
        <section className="space-y-6">
          <p
            className="text-xs uppercase tracking-[0.28em] text-red-500/90 font-semibold"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            The Meeting Was Never Private
          </p>

          <h1
            className="text-3xl sm:text-5xl font-bold tracking-wide text-white leading-[1.12] drop-shadow-[0_0_30px_rgba(220,38,38,0.28)]"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            Step Into
            <span className="block whitespace-nowrap">The Darkness</span>
          </h1>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              data-sound="startImpact"
              data-hover-sound="ctaHoverSurge"
              onMouseLeave={() => stopUiHoverSound()}
              onClick={onStartInstantMeeting}
              className="group relative overflow-hidden inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg bg-gradient-to-b from-[#c81e1e] to-[#8e1414] hover:from-[#dc2626] hover:to-[#991b1b] active:scale-[0.985] text-white font-semibold text-sm tracking-wide transition-all duration-200 shadow-[0_6px_20px_rgba(0,0,0,0.65)] cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              />
              <Video className="w-4 h-4 relative z-10 text-red-100" />
              <span className="relative z-10">Start Instant Meeting</span>
              <ArrowRight className="w-3.5 h-3.5 relative z-10 text-red-200/80 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              data-sound="scheduleOpen"
              onClick={() => setIsScheduleOpen(true)}
              className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.1] hover:border-red-500/45 hover:-translate-y-0.5 active:scale-[0.985] text-neutral-200 font-medium text-sm transition-all duration-150 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-red-400" />
              <span>Schedule for Later</span>
            </button>
          </div>

          <p className="text-xs font-mono text-neutral-500 tracking-wider pt-2">
            Guest Only &nbsp;·&nbsp; HD Video &amp; Mic &nbsp;·&nbsp; Screen Sharing
          </p>
        </section>

        {/* Right: Clean Smoked-Glass Room Join Panel */}
        <section className="relative bg-[#09070b]/85 border border-white/[0.08] rounded-xl p-6 sm:p-7 backdrop-blur-md shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
          <CornerSpiderWeb className="pointer-events-none absolute top-0 right-0 w-20 h-20 text-white/[0.07] -scale-x-100" />

          <h2 className="text-sm font-semibold text-neutral-200 tracking-wide mb-1.5">
            Join an existing room
          </h2>
          <p className="text-xs text-neutral-500 mb-5">
            Paste an invitation link or room code to enter directly.
          </p>

          <form onSubmit={handleJoinSubmit} className="space-y-3">
            <input
              type="text"
              placeholder="Enter meeting code or URL"
              value={meetingInput}
              onChange={(e) => {
                setMeetingInput(e.target.value);
                if (error) setError(null);
              }}
              className="w-full bg-black/60 border border-white/[0.1] focus:border-red-600/80 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition-colors"
            />
            <button
              type="submit"
              data-sound="none"
              disabled={!meetingInput.trim()}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-white/[0.06] hover:bg-[#b91c1c] border border-white/[0.08] hover:border-red-500/50 disabled:opacity-35 disabled:hover:bg-white/[0.06] disabled:cursor-not-allowed text-white font-medium text-sm transition-colors cursor-pointer"
            >
              <span>Join</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {error && (
              <p className="text-xs text-red-400 font-mono pt-1 animate-fadeIn">
                {error}
              </p>
            )}
          </form>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="relative z-20 max-w-5xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 py-3 text-[11px] font-mono text-neutral-500/80 tracking-wider">
        <span>© 2026 OMEN · All rights reserved · Made for Kiroween 2026</span>
        <span>Private &nbsp;·&nbsp; Ephemeral &nbsp;·&nbsp; Browser-Native</span>
      </footer>

      {/* Schedule Meeting Modal (Code-split) */}
      {isScheduleOpen && (
        <Suspense fallback={null}>
          <ScheduleMeetingModal
            isOpen={isScheduleOpen}
            onClose={() => {
              playUiSound('latch', 0.65);
              setIsScheduleOpen(false);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
