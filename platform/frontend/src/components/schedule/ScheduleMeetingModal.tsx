import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Copy, Check, ExternalLink, X, Clock } from 'lucide-react';
import { generateGoogleCalendarUrl, generateMeetingInviteText } from '../../utils/calendar';
import { useFocusTrap } from '../../hooks/useFocusTrap';

export interface ScheduleMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  meetingId?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

export const ScheduleMeetingModal: React.FC<ScheduleMeetingModalProps> = ({
  isOpen,
  onClose,
  meetingId,
  triggerRef,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });
  // Default date to today
  const getTodayDateString = () => {
    const today = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  };

  // Default time to nearest future 30-min block
  const getDefaultTimeString = () => {
    const now = new Date();
    const minutes = now.getMinutes();
    const roundedMinutes = minutes < 30 ? 30 : 0;
    const hour = minutes < 30 ? now.getHours() : (now.getHours() + 1) % 24;
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(hour)}:${pad(roundedMinutes)}`;
  };

  const [title, setTitle] = useState('OMEN Video Meeting');
  const [date, setDate] = useState(getTodayDateString());
  const [startTime, setStartTime] = useState(getDefaultTimeString());
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [description, setDescription] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Generate or use current meeting link
  const currentMeetingId = meetingId || crypto.randomUUID();
  const meetingUrl = `${window.location.origin}/room/${currentMeetingId}`;

  // Reset copied state on open
  useEffect(() => {
    if (isOpen) {
      setIsCopied(false);
    }
  }, [isOpen]);

  // Handle Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const scheduleOptions = {
    title,
    date,
    startTime,
    durationMinutes,
    description: description.trim() || undefined,
    meetingUrl,
  };

  const handleOpenGoogleCalendar = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    try {
      const url = generateGoogleCalendarUrl(scheduleOptions);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid schedule configuration';
      setValidationError(msg);
    }
  };

  const handleCopyInvite = async () => {
    setValidationError(null);
    try {
      const inviteText = generateMeetingInviteText(scheduleOptions);
      await navigator.clipboard.writeText(inviteText);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to copy invite';
      setValidationError(msg);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div
        ref={containerRef}
        className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl p-6 sm:p-7 focus-visible:outline-none"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-rose-950/40 border border-rose-800/40 flex items-center justify-center text-rose-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 id="schedule-modal-title" className="text-lg font-semibold text-zinc-100">
              Schedule Video Meeting
            </h2>
            <p className="text-xs text-zinc-400">Add to your calendar or share an invitation link</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleOpenGoogleCalendar} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Meeting Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={100}
              placeholder="e.g. Ritual Planning, Standup"
              className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                min={getTodayDateString()}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 45, 60].map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setDurationMinutes(dur)}
                  className={`py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    durationMinutes === dur
                      ? 'bg-rose-950/60 border-rose-600/80 text-rose-300'
                      : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {dur}m
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Agenda / Notes <span className="text-zinc-500">(Optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              maxLength={300}
              placeholder="Add agenda or preparation notes..."
              className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-rose-500 focus:ring-1 focus:ring-rose-500 resize-none"
            />
          </div>

          {/* Meeting Link Preview */}
          <div className="p-3 bg-zinc-900/50 rounded-xl border border-zinc-800/80 text-xs text-zinc-400 flex items-center justify-between">
            <span className="truncate pr-2 font-mono text-[11px] text-zinc-300">{meetingUrl}</span>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 shrink-0 font-medium transition-colors"
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Invite</span>
                </>
              )}
            </button>
          </div>

          {/* Validation Error */}
          {validationError && (
            <p className="text-xs text-rose-400 font-mono text-center pt-1">
              {validationError}
            </p>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 bg-rose-600 hover:bg-rose-500 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-rose-900/30 transition-all text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Add to Google Calendar
            </button>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium py-2.5 px-4 rounded-xl transition-colors text-sm"
            >
              <Copy className="w-4 h-4" />
              Copy Details
            </button>
          </div>
          <p className="text-[11px] text-center text-zinc-500 pt-1">
            Opens Google Calendar with your date, time, and meeting URL prefilled.
          </p>
        </form>
      </div>
    </div>
  );
};

