# Design Specification: Real-Time Collaboration & Scheduling

## 1. Architectural Overview & Assessment

OMEN's architecture is strictly layered and client-coordinated:
- **Backend**: Express + Zod + LiveKit Server SDK. Generates cryptographically signed JWT tokens with explicit VideoGrant permissions.
- **Frontend**: React 19 + Vite 6 + Tailwind CSS + LiveKit Components React + LiveKit Client.
- **Milestone 2 Foundation**: Single source of truth LiveKit connection (`LiveKitRoom`), session-scoped cleanup coordinator (`MediaCleanupCoordinator`), hardware-fallback lobby, adaptive grid, and screen-sharing stage.

Milestone 3 extends this without adding any external services, external WebSockets, or databases. LiveKit's existing WebRTC Data Channel protocol transports all in-meeting real-time collaboration.

```mermaid
graph TD
    A[MeetingRoom Component] --> B[LiveKitRoom Context]
    B --> C[useMeetingChat Hook]
    B --> D[useMeetingReactions Hook]
    
    C -->|publishData reliable: true| E[LiveKit SFU Data Channel]
    D -->|publishData reliable: false| E
    
    E -->|RoomEvent.DataReceived| C
    E -->|RoomEvent.DataReceived| D
    
    C --> F[ChatPanel Component]
    D --> G[FloatingReactionsOverlay Component]
    
    A --> H[MeetingControls]
    H -->|Toggle Chat| F
    H -->|Open Picker| I[ReactionPicker Component]
    I -->|Trigger Emoji| D
    
    J[HomeView / MeetingControls] --> K[ScheduleMeetingModal]
    K -->|Generate Template URL| L[Google Calendar Web App]
```

---

## 2. Protocol Specification & Validation Schema

### 2.1 Topic Names & Packet Types
All data packets use the standard topic:
- `topic: "omen-collab"` (or dedicated `"omen-chat"` and `"omen-reactions"`).
To keep data separation clean and avoid event routing collisions, we establish two dedicated topics:
- `TOPIC_CHAT = 'omen-chat'`
- `TOPIC_REACTION = 'omen-reaction'`

### 2.2 Wire Format & Zod Schemas
Data is transmitted as UTF-8 encoded JSON in `Uint8Array` buffers.

```typescript
import { z } from 'zod';

export const PROTOCOL_VERSION = 1;

export const AllowedEmojiEnum = z.enum(['👍', '👏', '❤️', '😂', '😮', '🎉']);
export type AllowedEmoji = z.infer<typeof AllowedEmojiEnum>;

// Chat Message Schema
export const ChatMessagePayloadSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('chat_message'),
  id: z.string().uuid(),
  senderIdentity: z.string().min(1).max(64),
  senderName: z.string().min(1).max(32),
  text: z.string().trim().min(1).max(500),
  timestamp: z.number().int().positive(),
});

export type ChatMessagePayload = z.infer<typeof ChatMessagePayloadSchema>;

// Emoji Reaction Schema
export const EmojiReactionPayloadSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('emoji_reaction'),
  id: z.string().uuid(),
  senderIdentity: z.string().min(1).max(64),
  senderName: z.string().min(1).max(32),
  emoji: AllowedEmojiEnum,
  timestamp: z.number().int().positive(),
});

export type EmojiReactionPayload = z.infer<typeof EmojiReactionPayloadSchema>;

// Discriminated Wire Union
export const CollaborationPacketSchema = z.discriminatedUnion('type', [
  ChatMessagePayloadSchema,
  EmojiReactionPayloadSchema,
]);

export type CollaborationPacket = z.infer<typeof CollaborationPacketSchema>;
```

### 2.3 Serialization Helpers
```typescript
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function encodePayload<T>(payload: T): Uint8Array {
  return encoder.encode(JSON.stringify(payload));
}

export function decodePayload(bytes: Uint8Array): unknown {
  try {
    const text = decoder.decode(bytes);
    return JSON.parse(text);
  } catch {
    return null;
  }
}
```

---

## 3. Ephemeral In-Meeting Chat Architecture

### 3.1 Hook: `useMeetingChat`
```typescript
export interface ChatMessage extends ChatMessagePayload {
  isLocal: boolean;
}

export interface UseMeetingChatReturn {
  messages: ChatMessage[];
  unreadCount: number;
  isChatOpen: boolean;
  toggleChat: () => void;
  closeChat: () => void;
  sendMessage: (text: string) => Promise<boolean>;
  canSend: boolean;
}
```

#### Lifecycle & Safeguards:
1. **Memory Bound**: Maximum 200 messages retained in memory (`messages.slice(-200)`).
2. **Ephemeral Scoping**: Stored strictly in React component state (`useState<ChatMessage[]>([])`). No local/session/indexedDB persistence.
3. **Identity Verification**: When a message arrives via `RoomEvent.DataReceived`:
   - Inspect `participant?.identity`.
   - If payload `senderIdentity !== participant.identity`, log warning and bind `senderIdentity = participant.identity` to prevent identity spoofing.
4. **Unread Counter**: Increments on remote messages when `isChatOpen === false`; resets to `0` when `isChatOpen` becomes `true`.
5. **Connection Gate**: `canSend` is only true when `room.state === ConnectionState.Connected`.

---

## 4. Floating Emoji Reactions Architecture

### 4.1 Hook: `useMeetingReactions`
```typescript
export interface ActiveReaction {
  id: string;
  emoji: AllowedEmoji;
  senderName: string;
  isLocal: boolean;
  xOffsetPercent: number; // Random horizontal jitter 10% - 90%
}

export interface UseMeetingReactionsReturn {
  activeReactions: ActiveReaction[];
  sendReaction: (emoji: AllowedEmoji) => Promise<void>;
}
```

#### Visual Pipeline & Animation:
1. **Trigger**: User clicks an emoji in `ReactionPicker`.
2. **Transmission**: `publishData(encodePayload(reaction), { reliable: false, topic: 'omen-reaction' })`.
3. **Local Echo**: Active reaction is added immediately to `activeReactions` state.
4. **Animation**: Rendered in `FloatingReactionsOverlay`:
   - Positioned fixed across viewport (`pointer-events-none`).
   - CSS animation `animate-float-up`: moves `translateY(0)` to `translateY(-180px)`, opacity `1` to `0`, with subtle rotation.
   - Respects `@media (prefers-reduced-motion)` by fading in place rather than floating.
5. **Timer Cleanup**: A 3.5s `setTimeout` removes the reaction from the array. Unmounting cleans up all pending timers.
6. **Concurrency Cap**: Maximum 30 concurrent active reactions. If overflow occurs, oldest reactions are discarded.

---

## 5. Google Calendar Scheduling Architecture

### 5.1 URL Generator Specification (`utils/calendar.ts`)
Google Calendar exposes a prefilled event template URL:
`https://calendar.google.com/calendar/render?action=TEMPLATE&text={title}&dates={startISO}/{endISO}&details={details}&location={location}`

#### ISO Date Formatting Algorithm:
Google Calendar template URLs require ISO 8601 basic UTC format without hyphens or colons: `YYYYMMDDTHHmmssZ`.

```typescript
export interface ScheduleEventOptions {
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm (24h)
  durationMinutes: number;
  description?: string;
  meetingUrl: string;
}

export function generateGoogleCalendarUrl(options: ScheduleEventOptions): string {
  const { title, date, startTime, durationMinutes, description, meetingUrl } = options;
  
  // Parse local date & time
  const [year, month, day] = date.split('-').map(Number);
  const [hours, minutes] = startTime.split(':').map(Number);
  
  const startDateTime = new Date(year, month - 1, day, hours, minutes, 0);
  const endDateTime = new Date(startDateTime.getTime() + durationMinutes * 60 * 1000);
  
  const formatUtcIso = (d: Date) => {
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };
  
  const startIso = formatUtcIso(startDateTime);
  const endIso = formatUtcIso(endDateTime);
  
  const details = description 
    ? `${description}\n\nJoin OMEN Meeting:\n${meetingUrl}`
    : `Join OMEN Meeting:\n${meetingUrl}`;
    
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'OMEN Video Meeting',
    dates: `${startIso}/${endIso}`,
    details,
    location: meetingUrl,
  });
  
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
```

---

## 6. Component Hierarchy & Layout Integration

```
App
└── MeetingRouter
    ├── HomeView
    │   └── ScheduleMeetingModal (Triggered via "Schedule for Later" button)
    │
    └── MeetingRoute
        ├── LobbyView
        └── MeetingRoom
            ├── VideoGrid / ScreenShareStage
            ├── FloatingReactionsOverlay (Z-index 40, pointer-events-none)
            ├── ChatPanel (Z-index 50, right slide-over)
            └── MeetingControls (Z-index 50)
                ├── Mic / Cam / Screen / Settings
                ├── ReactionPicker Popover (👍, 👏, ❤️, 😂, 😮, 🎉)
                ├── Chat Toggle Button (with unread badge)
                └── Schedule Button / Share Button
```

---

## 7. Edge Cases & Risk Mitigations

| Risk / Edge Case | Failure Mode | Architectural Mitigation |
| :--- | :--- | :--- |
| **Rapid chat flooding / spam** | Memory overflow or DOM freeze | Hard cap of 200 in-memory messages; input debouncing; 500-char max message length. |
| **Data channel delivery before connection established** | Dropped message or SDK crash | `canSend` guard checks `room.state === ConnectionState.Connected`; UI disables send button when reconnecting. |
| **Simultaneous emoji barrage (100+ clicks)** | Excessive DOM nodes causing lag | Capped at 30 simultaneous active reactions; rate-limited trigger; pooled animation nodes. |
| **Malicious or forged sender identity** | Remote user pretends to be another participant | Receiver extracts `participant.identity` directly from LiveKit `DataReceived` callback and overrides payload `senderIdentity`. |
| **XSS injection via chat text** | Script execution in message panel | React JSX auto-escapes all strings; no raw HTML rendering; strict string length validation. |
| **Timezone mismatch in calendar** | Calendar event created at incorrect time | Calculated via JavaScript `Date` instance with local offset converted explicitly to UTC (`Z` format). |
| **Screen reader accessibility** | Blind users unaware of incoming messages | Chat message container marked with `role="log"` and `aria-live="polite"`. |
