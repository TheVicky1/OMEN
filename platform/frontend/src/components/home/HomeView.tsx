import { useState, lazy, Suspense, type FormEvent } from 'react';
import { Video, ArrowRight, ShieldCheck, Zap, Sparkles, Calendar } from 'lucide-react';
import { extractMeetingId } from '../../utils/uuid.js';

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
      setError('Please enter a valid meeting code or link (UUID v4).');
      return;
    }

    onJoinMeeting(extractedId);
  };

  return (
    <div className="min-h-screen bg-[#050507] text-[#f3f4f6] flex flex-col justify-between p-6 selection:bg-[#e50914] selection:text-white">
      {/* Top Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between py-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-[#e50914]/10 border border-[#e50914]/40 flex items-center justify-center">
            <Video className="w-4 h-4 text-[#e50914]" />
          </div>
          <span className="font-mono font-bold tracking-widest text-lg uppercase text-white">
            OMEN
          </span>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-3 py-1 rounded-full">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>LiveKit SFU Operational</span>
        </div>
      </header>

      {/* Main Hero Card */}
      <main className="max-w-xl w-full mx-auto my-auto bg-[#0d0d12] border border-[#1f1f2e] rounded-2xl p-8 sm:p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden">
        {/* Subtle accent glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-[#e50914] to-transparent opacity-80" />

        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-3">
            Real-Time Video Conferencing
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">
            Zero accounts. Zero trackers. Ephemeral, high-definition audio and video meetings powered by WebRTC.
          </p>
        </div>

        {/* Primary Action: Instant Meeting */}
        <div className="space-y-4">
          <button
            type="button"
            onClick={onStartInstantMeeting}
            className="w-full flex items-center justify-center space-x-2 py-3.5 px-6 rounded-xl bg-[#e50914] hover:bg-[#c80812] active:scale-[0.99] text-white font-medium text-sm transition-all duration-150 shadow-lg shadow-[#e50914]/20 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Start Instant Meeting</span>
          </button>

          {/* Schedule for Later */}
          <button
            type="button"
            onClick={() => setIsScheduleOpen(true)}
            className="w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-xl bg-[#14141e] hover:bg-[#1a1a28] border border-[#232336] active:scale-[0.99] text-neutral-200 font-medium text-sm transition-all duration-150 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-rose-400" />
            <span>Schedule for Later</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center pt-2">
            <div className="w-full border-t border-[#1f1f2e]" />
            <span className="absolute bg-[#0d0d12] px-3 text-xs text-neutral-400 uppercase tracking-widest font-mono">
              or
            </span>
          </div>

          {/* Secondary Action: Join with code/URL */}
          <form onSubmit={handleJoinSubmit} className="space-y-3 pt-2">
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Enter meeting code or URL"
                value={meetingInput}
                onChange={(e) => {
                  setMeetingInput(e.target.value);
                  if (error) setError(null);
                }}
                className="flex-1 bg-[#14141e] border border-[#2a2a3e] focus:border-[#e50914] focus:ring-1 focus:ring-[#e50914] rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors"
              />
              <button
                type="submit"
                disabled={!meetingInput.trim()}
                className="flex items-center justify-center space-x-1 py-2.5 px-5 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors cursor-pointer"
              >
                <span>Join</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <p className="text-xs text-red-400 font-mono text-center pt-1 animate-fadeIn">
                {error}
              </p>
            )}
          </form>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-3 gap-3 pt-8 mt-8 border-t border-[#1f1f2e] text-center">
          <div className="flex flex-col items-center">
            <ShieldCheck className="w-4 h-4 text-neutral-400 mb-1" />
            <span className="text-[11px] text-neutral-400">Guest Only</span>
          </div>
          <div className="flex flex-col items-center">
            <Sparkles className="w-4 h-4 text-neutral-400 mb-1" />
            <span className="text-[11px] text-neutral-400">HD Video & Mic</span>
          </div>
          <div className="flex flex-col items-center">
            <Zap className="w-4 h-4 text-neutral-400 mb-1" />
            <span className="text-[11px] text-neutral-400">Screen Sharing</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto text-center py-4 text-xs font-mono text-neutral-400">
        OMEN Platform — Layer 1 Core Conferencing Engine
      </footer>

      {/* Schedule Meeting Modal (Code-split) */}
      {isScheduleOpen && (
        <Suspense fallback={null}>
          <ScheduleMeetingModal
            isOpen={isScheduleOpen}
            onClose={() => setIsScheduleOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
