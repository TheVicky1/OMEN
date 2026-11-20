import React, { useState, useRef, useEffect } from 'react';
import { X, Send, AlertCircle, Clock, Check, RotateCcw } from 'lucide-react';
import type { ChatMessage } from '../../hooks/useMeetingChat';

export interface ChatPanelProps {
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => Promise<boolean>;
  onRetryMessage?: (messageId: string) => Promise<boolean>;
  canSend: boolean;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  isOpen,
  onClose,
  messages,
  onSendMessage,
  onRetryMessage,
  canSend,
}) => {
  const [inputText, setInputText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when messages update
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  // Escape key handler for drawer dismissal
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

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
      className="fixed inset-y-0 right-0 z-50 w-full sm:w-80 md:w-96 h-full h-[100dvh] max-h-[100dvh] bg-zinc-950/95 backdrop-blur-md border-l border-zinc-800 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out"
      role="region"
      aria-label="Meeting Chat"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-800 bg-zinc-900/60">
        <div>
          <h2 className="text-sm font-semibold text-zinc-100">Meeting Chat</h2>
          <p className="text-xs text-zinc-400">Ephemeral • Zero persistence</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer"
          aria-label="Close chat drawer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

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

      {/* Input Area */}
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
    </aside>
  );
};
