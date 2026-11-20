import React from 'react';
import { MeetingSidebar, type MeetingSidebarProps } from './MeetingSidebar.js';
import type { ChatMessage } from '../../hooks/useMeetingChat.js';

export type { ChatMessage };
export type ChatPanelProps = MeetingSidebarProps;

export const ChatPanel: React.FC<MeetingSidebarProps> = (props) => {
  return <MeetingSidebar {...props} activeTab={props.activeTab || 'chat'} />;
};

export { MeetingSidebar };
