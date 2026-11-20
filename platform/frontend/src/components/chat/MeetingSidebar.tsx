import React, { useState, useRef, useEffect } from 'react';
import { useParticipants, useLocalParticipant } from '@livekit/components-react';
import { X, Send, AlertCircle, Clock, Check, RotateCcw, MessageSquare, Users, MicOff, VideoOff, Mic, Video } from 'lucide-react';
import type { ChatMessage } from '../../hooks/useMeetingChat';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ConnectionQualityBadge } from '../room/ParticipantTile';

export type SidebarTab = 'chat' | 'people';

export interface MeetingSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeTab?: SidebarTab;
  onTabChange?: (tab: SidebarTab) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
  // Chat props
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<boolean>;
  onRetryMessage?: (messageId: string) => Promise<boolean>;
  canSend: boolean;
  unreadCount?: number;
}

export const MeetingSidebar: React.FC<MeetingSidebarProps> = ({
  isOpen,
  onClose,
  activeTab = 'chat',
  onTabChange,
  triggerRef,
  messages,
  onSendMessage,
  onRetryMessage,
  canSend,
  unreadCount = 0,
}) => {
  // Preserve in-progress chat draft across tab switches and close/reopen
  const [inputText, setInputText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentTab, setCurrentTab] = useState<SidebarTab>(activeTab);

  const containerRef = useRef<HTMLElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();

  // Synchronize incoming activeTab prop with internal state
  useEffect(() => {
    setCurrentTab(activeTab);
  }, [activeTab]);

  // Focus trap management (WCAG AA: Tab wrapping, Escape dismissal, Focus restoration)
  useFocusTrap({
    isOpen,
    containerRef,
    triggerRef,
    onClose,
  });

  // Focus input when opened directly to chat tab
  useEffect(() => {
    if (isOpen && currentTab === 'chat') {
      inputRef.current?.focus();
    }
  }, [isOpen, currentTab]);

  // Auto-scroll to bottom of chat when new messages arrive
  useEffect(() => {
    if (isOpen && currentTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, currentTab]);

  if (!isOpen) return null;

  const handleTabSwitch = (tab: SidebarTab) => {
    setCurrentTab(tab);
    onTabChange?.(tab);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, tab: SidebarTab) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextTab: SidebarTab = tab === 'chat' ? 'people' : 'chat';
      handleTabSwitch(nextTab);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || !canSend || isSubmitting || trimmed.length > 500) return;

    setIsSubmitting(true);
    try {
      const ok = await onSendMessage(trimmed);
      if (ok) {
        setInputText('');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const formatTime = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <aside
      ref={containerRef}
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-80 md:w-96 h-full h-[100dvh] max-h-[100dvh] bg-zinc-950/95 backdrop-blur-md border-l border-zinc-800 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out focus-visible:outline-none"
      role="region"
      aria-label={currentTab === 'people' ? 'Meeting People' : 'Meeting Chat'}
      data-testid="meeting-sidebar"
    >
      {/* Header with Title & Dismiss Action */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Meeting Room</h2>
          <p className="text-xs text-zinc-400">Layer 1 Ephemeral Collaboration</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
          aria-label={currentTab === 'people' ? 'Close people roster' : 'Close chat drawer'}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Segmented Tab Navigation (WCAG Tablist) */}
      <div
        className="flex items-center px-4 pt-2.5 pb-2 bg-zinc-900/40 border-b border-zinc-800 gap-2"
        role="tablist"
        aria-label="Sidebar views"
      >
        <button
          type="button"
          role="tab"
          id="tab-chat"
          aria-selected={currentTab === 'chat'}
          aria-controls="panel-chat"
          tabIndex={currentTab === 'chat' ? 0 : -1}
          onClick={() => handleTabSwitch('chat')}
          onKeyDown={(e) => handleTabKeyDown(e, 'chat')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            currentTab === 'chat'
              ? 'bg-rose-600/90 text-white shadow-sm shadow-rose-950'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Chat</span>
          {unreadCount > 0 && currentTab !== 'chat' && (
            <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          id="tab-people"
          aria-selected={currentTab === 'people'}
          aria-controls="panel-people"
          tabIndex={currentTab === 'people' ? 0 : -1}
          onClick={() => handleTabSwitch('people')}
          onKeyDown={(e) => handleTabKeyDown(e, 'people')}
          className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
            currentTab === 'people'
              ? 'bg-rose-600/90 text-white shadow-sm shadow-rose-950'
              : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>People ({participants.length})</span>
        </button>
      </div>

      {/* =================================================================== */}
      {/* TAB PANEL 1: CHAT                                                   */}
      {/* =================================================================== */}
      {currentTab === 'chat' && (
        <div
          id="panel-chat"
          role="tabpanel"
          aria-labelledby="tab-chat"
          className="flex-1 flex flex-col overflow-hidden"
        >
          {/* Ephemeral Notice Banner */}
          <div className="px-4 py-2 bg-zinc-900/40 border-b border-zinc-800/60 text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Messages disappear when the meeting ends.
          </div>

          {/* Messages Container */}
          <div
            className="flex-1 overflow-y-auto p-4 space-y-3.5"
            role="log"
            aria-live="polite"
            aria-atomic="false"
          >
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500">
                <p className="text-sm font-medium">No messages yet</p>
                <p className="text-xs mt-1 text-zinc-600">Send a message to everyone in the meeting.</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isLocal ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {msg.isLocal ? 'You' : msg.senderName}
                    </span>
                    <span className="text-[10px] text-zinc-500">{formatTime(msg.timestamp)}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words ${
                      msg.isLocal
                        ? 'bg-rose-600/90 text-white rounded-tr-sm'
                        : 'bg-zinc-800/90 text-zinc-100 rounded-tl-sm border border-zinc-700/50'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.isLocal && msg.status && (
                    <div className="flex items-center gap-1 mt-0.5 px-1 text-[10px] text-zinc-500">
                      {msg.status === 'sending' && (
                        <>
                          <Clock className="w-2.5 h-2.5 animate-spin" />
                          <span>Sending...</span>
                        </>
                      )}
                      {msg.status === 'sent' && (
                        <>
                          <Check className="w-2.5 h-2.5 text-zinc-400" />
                          <span>Sent</span>
                        </>
                      )}
                      {msg.status === 'failed' && (
                        <div className="flex items-center gap-1.5 text-rose-400">
                          <AlertCircle className="w-2.5 h-2.5" />
                          <span>Failed to deliver</span>
                          {onRetryMessage && (
                            <button
                              type="button"
                              onClick={() => onRetryMessage(msg.id)}
                              disabled={!canSend}
                              className="flex items-center gap-1 ml-1 text-zinc-300 hover:text-white underline underline-offset-2 disabled:opacity-40 transition-colors cursor-pointer"
                              aria-label={`Retry sending message: ${msg.text.slice(0, 20)}`}
                            >
                              <RotateCcw className="w-2.5 h-2.5" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Area (Retains Draft) */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-zinc-800 bg-zinc-900/60">
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={canSend ? 'Send a message...' : 'Connecting to chat...'}
                disabled={!canSend || isSubmitting}
                maxLength={500}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-xl pl-3.5 pr-10 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-rose-500/80 focus:ring-1 focus:ring-rose-500/80 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={!canSend || !inputText.trim() || isSubmitting || inputText.trim().length > 500}
                className="absolute right-1.5 p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 disabled:opacity-30 disabled:hover:text-zinc-400 transition-colors"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between mt-1 px-1">
              <span className="text-[10px] text-zinc-600">Enter to send</span>
              <span
                className={`text-[10px] ${
                  inputText.length > 450 ? 'text-amber-500' : 'text-zinc-600'
                }`}
              >
                {inputText.length}/500
              </span>
            </div>
          </form>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB PANEL 2: PEOPLE (PARTICIPANT ROSTER)                           */}
      {/* =================================================================== */}
      {currentTab === 'people' && (
        <div
          id="panel-people"
          role="tabpanel"
          aria-labelledby="tab-people"
          className="flex-1 overflow-y-auto p-4 space-y-3"
        >
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2 px-1">
            In this call ({participants.length})
          </div>

          <div className="space-y-2">
            {participants.map((p) => {
              const isLocal = p.isLocal || p === localParticipant;
              const displayName = p.name || (isLocal ? 'You' : p.identity.slice(0, 8));
              const initials = displayName.charAt(0).toUpperCase();
              const isMicMuted = !p.isMicrophoneEnabled;
              const isCamMuted = !p.isCameraEnabled;

              const micText = isMicMuted ? 'Microphone off' : 'Microphone on';
              const camText = isCamMuted ? 'Camera off' : 'Camera on';
              const statusSummary = `${micText} • ${camText}`;

              return (
                <div
                  key={p.identity}
                  className="flex items-center justify-between p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:bg-zinc-900 transition-colors"
                >
                  {/* Left: Avatar & Identity Details */}
                  <div className="flex items-center space-x-3 min-w-0 pr-2">
                    <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-white font-bold text-sm shrink-0 font-mono">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1.5">
                        <span className="text-xs font-medium text-zinc-100 truncate">
                          {displayName}
                        </span>
                        {isLocal && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-950/80 text-rose-300 border border-rose-800/50">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 font-mono truncate" title={statusSummary}>
                        {statusSummary}
                      </p>
                    </div>
                  </div>

                  {/* Right: Media & Connection Quality Indicators */}
                  <div className="flex items-center space-x-2 shrink-0">
                    {/* Mic State Icon */}
                    <span
                      title={micText}
                      className={`p-1 rounded-md ${
                        isMicMuted ? 'text-red-400 bg-red-950/30' : 'text-emerald-400 bg-emerald-950/30'
                      }`}
                    >
                      {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    </span>

                    {/* Camera State Icon */}
                    <span
                      title={camText}
                      className={`p-1 rounded-md ${
                        isCamMuted ? 'text-zinc-500 bg-zinc-800/40' : 'text-emerald-400 bg-emerald-950/30'
                      }`}
                    >
                      {isCamMuted ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                    </span>

                    {/* WebRTC Connection Quality Indicator */}
                    <ConnectionQualityBadge participant={p} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
