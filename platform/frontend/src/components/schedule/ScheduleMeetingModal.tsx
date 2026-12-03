import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Calendar, Clock, Copy, Check, ExternalLink, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateGoogleCalendarUrl, generateMeetingInviteText } from '../../utils/calendar';
import { generateMeetingCode } from '../../utils/uuid';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { playUiSound } from '../../services/uiAudio';

export interface ScheduleMeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  meetingId?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
}

const pad = (n: number) => String(n).padStart(2, '0');

const getTodayDateString = () => {
  const today = new Date();
  return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
};

const getDefaultTimeString = () => {
  const now = new Date();
  const minutes = now.getMinutes();
  const roundedMinutes = minutes < 30 ? 30 : 0;
  const hour = minutes < 30 ? now.getHours() : (now.getHours() + 1) % 24;
  return `${pad(hour)}:${pad(roundedMinutes)}`;
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

function formatDateDisplay(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS_SHORT[m - 1]} ${pad(d)}, ${y}`;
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

  const [title, setTitle] = useState('OMEN Video Meeting');
  const [date, setDate] = useState(getTodayDateString);
  const [startTime, setStartTime] = useState(getDefaultTimeString);
  const [isCopied, setIsCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [openPicker, setOpenPicker] = useState<'date' | 'time' | null>(null);
  const [calMenu, setCalMenu] = useState<'month' | 'year' | null>(null);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const futureYears = useMemo(
    () => Array.from({ length: 11 }, (_, i) => currentYear + i),
    [currentYear],
  );

  const [viewYear, setViewYear] = useState(() => Number(date.split('-')[0]));
  const [viewMonth, setViewMonth] = useState(() => Number(date.split('-')[1]) - 1);

  const currentMeetingId = useMemo(() => meetingId || generateMeetingCode(), [meetingId]);
  const meetingUrl = `${window.location.origin}/room/${currentMeetingId}`;
  const todayStr = getTodayDateString();

  useEffect(() => {
    if (isOpen) {
      setIsCopied(false);
      setValidationError(null);
      setOpenPicker(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (openPicker) {
          setOpenPicker(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, openPicker, onClose]);

  if (!isOpen) return null;

  const scheduleOptions = {
    title,
    date,
    startTime,
    durationMinutes: 30,
    meetingUrl,
  };

  const handleOpenGoogleCalendar = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    try {
      const url = generateGoogleCalendarUrl(scheduleOptions);
      playUiSound('inviteConfirm', 0.78);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      playUiSound('error', 0.75);
      const msg = err instanceof Error ? err.message : 'Invalid schedule configuration';
      setValidationError(msg);
    }
  };

  const handleCopyInvite = async () => {
    setValidationError(null);
    try {
      const inviteText = generateMeetingInviteText(scheduleOptions);
      await navigator.clipboard.writeText(inviteText);
      playUiSound('inviteConfirm', 0.78);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500);
    } catch (err) {
      playUiSound('error', 0.75);
      const msg = err instanceof Error ? err.message : 'Failed to copy invite';
      setValidationError(msg);
    }
  };

  const [selHour, selMin] = startTime.split(':');
  const firstDayOffset = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
      onClick={() => setOpenPicker(null)}
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md bg-[#09070b]/95 border border-white/[0.09] rounded-xl shadow-[0_28px_80px_rgba(0,0,0,0.92)] p-6 sm:p-7 focus-visible:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-neutral-500 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          aria-label="Close modal"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <p
            className="text-[10px] uppercase tracking-[0.26em] text-red-500/90 font-semibold mb-1"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            Schedule Session
          </p>
          <h2
            id="schedule-modal-title"
            className="text-xl font-bold text-white tracking-wide flex items-center gap-2"
            style={{ fontFamily: '"Cinzel", Georgia, serif' }}
          >
            <Calendar className="w-4 h-4 text-red-400" />
            <span>Schedule Meeting</span>
          </h2>
        </div>

        {/* Simple 3-field Form */}
        <form onSubmit={handleOpenGoogleCalendar} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-neutral-400 mb-1.5">
              Meeting Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setOpenPicker(null)}
              required
              maxLength={100}
              placeholder="OMEN Video Meeting"
              className="w-full bg-black/60 border border-white/[0.1] focus:border-red-600/80 rounded-lg px-3.5 py-2.5 text-sm text-white placeholder-neutral-600 outline-none transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 relative">
            {/* Custom Date Picker */}
            <div className="relative">
              <label className="block text-xs font-mono text-neutral-400 mb-1.5">Date</label>
              <button
                type="button"
                data-sound="calendarTick"
                onClick={() => setOpenPicker(openPicker === 'date' ? null : 'date')}
                className={`w-full flex items-center justify-between bg-black/60 border rounded-lg px-3.5 py-2.5 text-sm text-white transition-colors cursor-pointer ${
                  openPicker === 'date' ? 'border-red-600/80' : 'border-white/[0.1] hover:border-white/20'
                }`}
              >
                <span>{formatDateDisplay(date)}</span>
                <Calendar className="w-3.5 h-3.5 text-red-400" />
              </button>

              {openPicker === 'date' && (
                <div className="absolute left-0 top-full mt-2 z-50 w-64 bg-[#0c080d] border border-[#3a161e] rounded-xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.95)]">
                  <div className="flex items-center justify-between mb-3 relative">
                    <div className="flex items-center gap-1.5">
                      {/* Month Hover/Click Selector */}
                      <div
                        className="relative"
                        onMouseEnter={() => setCalMenu('month')}
                        onMouseLeave={() => setCalMenu(null)}
                      >
                        <button
                          type="button"
                          onClick={() => setCalMenu(calMenu === 'month' ? null : 'month')}
                          className="px-1.5 py-0.5 rounded text-xs font-semibold text-white hover:bg-white/[0.08] hover:text-red-300 transition-colors cursor-pointer"
                        >
                          {MONTHS[viewMonth]}
                        </button>
                        {calMenu === 'month' && (
                          <div className="absolute left-0 top-full pt-1 z-50">
                            <div className="w-44 bg-[#09060b] border border-[#3a161e] rounded-lg p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.95)] grid grid-cols-3 gap-1">
                              {MONTHS_SHORT.map((mName, mIdx) => {
                                const isPastMonth = viewYear === currentYear && mIdx < currentMonth;
                                const isActive = mIdx === viewMonth;
                                return (
                                  <button
                                    key={mName}
                                    type="button"
                                    data-sound="calendarTick"
                                    disabled={isPastMonth}
                                    onClick={() => {
                                      setViewMonth(mIdx);
                                      setCalMenu(null);
                                    }}
                                    className={`py-1 rounded text-[11px] font-medium transition-colors ${
                                      isActive
                                        ? 'bg-[#b91c1c] text-white'
                                        : isPastMonth
                                        ? 'text-neutral-700 cursor-not-allowed'
                                        : 'text-neutral-300 hover:bg-white/[0.08] cursor-pointer'
                                    }`}
                                  >
                                    {mName}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Future Year Hover/Click Selector */}
                      <div
                        className="relative"
                        onMouseEnter={() => setCalMenu('year')}
                        onMouseLeave={() => setCalMenu(null)}
                      >
                        <button
                          type="button"
                          onClick={() => setCalMenu(calMenu === 'year' ? null : 'year')}
                          className="px-1.5 py-0.5 rounded text-xs font-semibold text-red-400 hover:bg-white/[0.08] hover:text-red-300 transition-colors cursor-pointer"
                        >
                          {viewYear}
                        </button>
                        {calMenu === 'year' && (
                          <div className="absolute left-0 top-full pt-1 z-50">
                            <div className="no-scrollbar w-24 max-h-44 overflow-y-auto bg-[#09060b] border border-[#3a161e] rounded-lg p-1 shadow-[0_16px_40px_rgba(0,0,0,0.95)] space-y-0.5">
                              {futureYears.map((yr) => (
                                <button
                                  key={yr}
                                  type="button"
                                  data-sound="calendarTick"
                                  onClick={() => {
                                    setViewYear(yr);
                                    if (yr === currentYear && viewMonth < currentMonth) {
                                      setViewMonth(currentMonth);
                                    }
                                    setCalMenu(null);
                                  }}
                                  className={`w-full py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                                    yr === viewYear
                                      ? 'bg-[#b91c1c] text-white'
                                      : 'text-neutral-300 hover:bg-white/[0.08]'
                                  }`}
                                >
                                  {yr}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-sound="calendarTick"
                        onClick={() => shiftMonth(-1)}
                        disabled={viewYear === currentYear && viewMonth <= currentMonth}
                        className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Previous month"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        data-sound="calendarTick"
                        onClick={() => shiftMonth(1)}
                        className="p-1 rounded hover:bg-white/[0.08] text-neutral-400 hover:text-white cursor-pointer"
                        aria-label="Next month"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-mono text-neutral-500 mb-1.5">
                    {DAYS.map((d) => (
                      <span key={d}>{d}</span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                    {Array.from({ length: firstDayOffset }).map((_, i) => (
                      <span key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: daysInMonth }, (_, i) => {
                      const day = i + 1;
                      const iso = `${viewYear}-${pad(viewMonth + 1)}-${pad(day)}`;
                      const isPast = iso < todayStr;
                      const isSelected = iso === date;
                      return (
                        <button
                          key={iso}
                          type="button"
                          data-sound="calendarTick"
                          disabled={isPast}
                          onClick={() => {
                            setDate(iso);
                            setOpenPicker(null);
                          }}
                          className={`h-7 w-7 mx-auto rounded-md text-xs font-medium transition-colors ${
                            isSelected
                              ? 'bg-[#b91c1c] text-white shadow-[0_0_12px_rgba(185,28,28,0.6)]'
                              : isPast
                              ? 'text-neutral-700 cursor-not-allowed'
                              : 'text-neutral-300 hover:bg-white/[0.08] hover:text-white cursor-pointer'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Custom Time Picker */}
            <div className="relative">
              <label className="block text-xs font-mono text-neutral-400 mb-1.5">Start Time</label>
              <button
                type="button"
                data-sound="calendarTick"
                onClick={() => setOpenPicker(openPicker === 'time' ? null : 'time')}
                className={`w-full flex items-center justify-between bg-black/60 border rounded-lg px-3.5 py-2.5 text-sm text-white transition-colors cursor-pointer ${
                  openPicker === 'time' ? 'border-red-600/80' : 'border-white/[0.1] hover:border-white/20'
                }`}
              >
                <span className="font-mono">{startTime}</span>
                <Clock className="w-3.5 h-3.5 text-red-400" />
              </button>

              {openPicker === 'time' && (
                <div className="absolute right-0 top-full mt-2 z-50 w-40 bg-[#0c080d] border border-[#3a161e] rounded-xl p-2 shadow-[0_20px_50px_rgba(0,0,0,0.95)] grid grid-cols-2 gap-1.5">
                  <div className="no-scrollbar max-h-48 overflow-y-auto space-y-0.5">
                    {HOURS.map((h) => (
                      <button
                        key={h}
                        type="button"
                        data-sound="calendarTick"
                        onClick={() => setStartTime(`${h}:${selMin}`)}
                        className={`w-full py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                          h === selHour
                            ? 'bg-[#b91c1c] text-white'
                            : 'text-neutral-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                  <div className="no-scrollbar max-h-48 overflow-y-auto space-y-0.5 border-l border-white/[0.06] pl-1.5">
                    {MINUTES.map((m) => (
                      <button
                        key={m}
                        type="button"
                        data-sound="calendarTick"
                        onClick={() => {
                          setStartTime(`${selHour}:${m}`);
                          setOpenPicker(null);
                        }}
                        className={`w-full py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                          m === selMin
                            ? 'bg-[#b91c1c] text-white'
                            : 'text-neutral-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {validationError && (
            <p className="text-xs text-red-400 font-mono pt-1">{validationError}</p>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              data-sound="none"
              className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-gradient-to-b from-[#c81e1e] to-[#8e1414] hover:from-[#dc2626] hover:to-[#991b1b] text-white font-semibold text-sm transition-colors shadow-[0_6px_20px_rgba(0,0,0,0.65)] cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Add to Google Calendar</span>
            </button>
            <button
              type="button"
              data-sound="none"
              onClick={handleCopyInvite}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.09] text-neutral-200 font-medium text-sm transition-colors cursor-pointer"
            >
              {isCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-red-400" />
                  <span>Copy Invite</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
