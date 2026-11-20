import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MeetingSidebar } from './MeetingSidebar.js';
import { ConnectionQuality } from 'livekit-client';
import type { ChatMessage } from '../../hooks/useMeetingChat.js';

// Mock LiveKit hooks
const mockLocalParticipant: any = {
  identity: 'local-user',
  name: 'Local User',
  isLocal: true,
  isMicrophoneEnabled: true,
  isCameraEnabled: true,
  _mockQuality: ConnectionQuality.Excellent,
};

const mockRemoteParticipant: any = {
  identity: 'remote-user',
  name: 'Remote Partner',
  isLocal: false,
  isMicrophoneEnabled: false,
  isCameraEnabled: false,
  _mockQuality: ConnectionQuality.Good,
};

vi.mock('@livekit/components-react', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    useParticipants: vi.fn(() => [mockLocalParticipant, mockRemoteParticipant]),
    useLocalParticipant: vi.fn(() => ({ localParticipant: mockLocalParticipant })),
    useConnectionQualityIndicator: vi.fn(({ participant }) => ({
      className: 'lk-connection-quality',
      quality: participant?._mockQuality || ConnectionQuality.Unknown,
    })),
  };
});

describe('MeetingSidebar Component (TASK-505)', () => {
  const defaultMessages: ChatMessage[] = [
    {
      id: 'msg-1',
      senderIdentity: 'remote-user',
      senderName: 'Remote Partner',
      text: 'Hello from remote!',
      timestamp: Date.now() - 5000,
      isLocal: false,
    },
    {
      id: 'msg-2',
      senderIdentity: 'local-user',
      senderName: 'Local User',
      text: 'Hey there!',
      timestamp: Date.now() - 1000,
      isLocal: true,
      status: 'sent',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom scrollIntoView stub
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders chat view by default when activeTab="chat" with messages and input', () => {
    const handleClose = vi.fn();
    const handleSend = vi.fn().mockResolvedValue(true);

    render(
      <MeetingSidebar
        isOpen={true}
        onClose={handleClose}
        activeTab="chat"
        messages={defaultMessages}
        onSendMessage={handleSend}
        canSend={true}
        unreadCount={0}
      />
    );

    // Sidebar region and header
    expect(screen.getByRole('region', { name: /Meeting Chat/i })).toBeDefined();
    expect(screen.getByText('Meeting Room')).toBeDefined();

    // Tab buttons
    const chatTab = screen.getByRole('tab', { name: /Chat/i });
    const peopleTab = screen.getByRole('tab', { name: /People \(2\)/i });
    expect(chatTab.getAttribute('aria-selected')).toBe('true');
    expect(peopleTab.getAttribute('aria-selected')).toBe('false');

    // Chat messages
    expect(screen.getByText('Hello from remote!')).toBeDefined();
    expect(screen.getByText('Hey there!')).toBeDefined();

    // Input form
    expect(screen.getByPlaceholderText('Send a message...')).toBeDefined();
  });

  it('switches between Chat and People tabs and updates aria-selected', () => {
    const handleTabChange = vi.fn();

    render(
      <MeetingSidebar
        isOpen={true}
        onClose={vi.fn()}
        activeTab="chat"
        onTabChange={handleTabChange}
        messages={defaultMessages}
        onSendMessage={vi.fn().mockResolvedValue(true)}
        canSend={true}
      />
    );

    const peopleTab = screen.getByRole('tab', { name: /People \(2\)/i });
    fireEvent.click(peopleTab);

    expect(handleTabChange).toHaveBeenCalledWith('people');
    expect(screen.getByRole('tab', { name: /People \(2\)/i }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', { name: /Chat/i }).getAttribute('aria-selected')).toBe('false');
    expect(screen.getByRole('region', { name: /Meeting People/i })).toBeDefined();
  });

  it('renders participant roster in People tab with hardware states, badges, and quality', () => {
    render(
      <MeetingSidebar
        isOpen={true}
        onClose={vi.fn()}
        activeTab="people"
        messages={defaultMessages}
        onSendMessage={vi.fn().mockResolvedValue(true)}
        canSend={true}
      />
    );

    // Header count
    expect(screen.getByText(/In this call \(2\)/i)).toBeDefined();

    // Local participant
    expect(screen.getByText('Local User')).toBeDefined();
    expect(screen.getByText('You')).toBeDefined();
    expect(screen.getByText(/Microphone on • Camera on/i)).toBeDefined();

    // Remote participant
    expect(screen.getByText('Remote Partner')).toBeDefined();
    expect(screen.getByText(/Microphone off • Camera off/i)).toBeDefined();

    // Connection quality indicators
    const qualityIndicators = screen.getAllByRole('status');
    expect(qualityIndicators.length).toBeGreaterThanOrEqual(2);
  });

  it('preserves in-progress chat draft text across tab switches', () => {
    render(
      <MeetingSidebar
        isOpen={true}
        onClose={vi.fn()}
        activeTab="chat"
        messages={defaultMessages}
        onSendMessage={vi.fn().mockResolvedValue(true)}
        canSend={true}
      />
    );

    // Type a draft
    const input = screen.getByPlaceholderText('Send a message...') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Work in progress draft text' } });
    expect(input.value).toBe('Work in progress draft text');

    // Switch to People tab
    const peopleTab = screen.getByRole('tab', { name: /People \(2\)/i });
    fireEvent.click(peopleTab);
    expect(screen.queryByPlaceholderText('Send a message...')).toBeNull();

    // Switch back to Chat tab
    const chatTab = screen.getByRole('tab', { name: /Chat/i });
    fireEvent.click(chatTab);

    // Draft preserved!
    const restoredInput = screen.getByPlaceholderText('Send a message...') as HTMLInputElement;
    expect(restoredInput.value).toBe('Work in progress draft text');
  });

  it('submits chat message and clears draft input on success', async () => {
    const handleSend = vi.fn().mockResolvedValue(true);

    render(
      <MeetingSidebar
        isOpen={true}
        onClose={vi.fn()}
        activeTab="chat"
        messages={defaultMessages}
        onSendMessage={handleSend}
        canSend={true}
      />
    );

    const input = screen.getByPlaceholderText('Send a message...') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'New message to submit' } });

    const submitBtn = screen.getByLabelText('Send message');
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(handleSend).toHaveBeenCalledWith('New message to submit');
      expect(input.value).toBe('');
    });
  });

  it('allows retrying a failed message with original message ID', () => {
    const handleRetry = vi.fn().mockResolvedValue(true);
    const failedMessages: ChatMessage[] = [
      {
        id: 'failed-uuid-1234',
        senderIdentity: 'local-user',
        senderName: 'Local User',
        text: 'This message failed',
        timestamp: Date.now() - 500,
        isLocal: true,
        status: 'failed',
      },
    ];

    render(
      <MeetingSidebar
        isOpen={true}
        onClose={vi.fn()}
        activeTab="chat"
        messages={failedMessages}
        onSendMessage={vi.fn().mockResolvedValue(true)}
        onRetryMessage={handleRetry}
        canSend={true}
      />
    );

    expect(screen.getByText('Failed to deliver')).toBeDefined();
    const retryBtn = screen.getByRole('button', { name: /Retry sending message/i });
    fireEvent.click(retryBtn);

    expect(handleRetry).toHaveBeenCalledWith('failed-uuid-1234');
  });

  it('dismisses sidebar when close button is clicked or Escape key is pressed', () => {
    const handleClose = vi.fn();

    render(
      <MeetingSidebar
        isOpen={true}
        onClose={handleClose}
        activeTab="chat"
        messages={defaultMessages}
        onSendMessage={vi.fn().mockResolvedValue(true)}
        canSend={true}
      />
    );

    // Close button click
    const closeBtn = screen.getByLabelText('Close chat drawer');
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);

    // Escape key press
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(2);
  });
});

