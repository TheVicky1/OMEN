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
All data packets use dedicated topics to prevent event routing collisions:
- `TOPIC_CHAT = 'omen-chat'` (published with `reliable: true`)
- `TOPIC_REACTION = 'omen-reaction'` (published with `reliable: false`)

### 2.2 Wire Format & Zod Schemas
To guarantee zero-trust identity and eliminate spoofing, **sender identity and display name are omitted from the wire payload entirely**. They are derived solely from the receiving LiveKit connection's verified participant reference (`participant.identity`, `participant.name`).

```typescript
import { z } from 'zod';

export const PROTOCOL_VERSION = 1;
export const MAX_PAYLOAD_BYTES = 16384; // 16KB boundary

export const AllowedEmojiEnum = z.enum(['👍', '👏', '❤️', '😂', '😮', '🎉']);
export type AllowedEmoji = z.infer<typeof AllowedEmojiEnum>;

// Chat Wire Payload (Identity omitted: derived from WebRTC participant)
export const ChatMessageWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('chat_message'),
  id: z.string().uuid(),
  text: z.string().trim().min(1).max(500),
  timestamp: z.number().int().positive(),
});

export type ChatMessageWire = z.infer<typeof ChatMessageWireSchema>;

// Emoji Reaction Wire Payload (Identity omitted)
export const EmojiReactionWireSchema = z.object({
  version: z.literal(PROTOCOL_VERSION),
  type: z.literal('emoji_reaction'),
  id: z.string().uuid(),
  emoji: AllowedEmojiEnum,
  timestamp: z.number().int().positive(),
});

export type EmojiReactionWire = z.infer<typeof EmojiReactionWireSchema>;

// Internal Validated Domain Models (Enriched with verified LiveKit identity)
export interface EnrichedChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  text: string;
  timestamp: number;
  isLocal: boolean;
}

export interface EnrichedReaction {
  id: string;
  senderIdentity: string;
  senderName: string;
  emoji: AllowedEmoji;
  timestamp: number;
  isLocal: boolean;
}
```

### 2.3 Serialization & Transport Service (`services/collaborationTransport.ts`)
```typescript
const encoder = new TextEncoder();
const decoder = new TextDecoder();

export function encodePayload<T>(payload: T): Uint8Array {
  return encoder.encode(JSON.stringify(payload));
}

export function decodePayloadSafely(bytes: Uint8Array): unknown {
  if (bytes.byteLength > MAX_PAYLOAD_BYTES) {
    console.warn('[OMEN:Transport] Dropped oversized payload exceeding 16KB');
    return null;
  }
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
export interface ChatMessage {
  id: string;
  senderIdentity: string;
  senderName: string;
  text: string;
  timestamp: number;
  isLocal: boolean;
  status?: 'sending' | 'sent' | 'failed';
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
1. **Zero-Trust Identity**: When a message arrives over `RoomEvent.DataReceived`:
   - `senderIdentity` is extracted directly from the LiveKit `participant.identity`.
   - `senderName` is extracted directly from `participant.name` (fallback to identity prefix).
   - Any identity fields in JSON are ignored.
2. **Deduplication**: Incoming message IDs (UUIDs) are checked against a sliding set of received IDs. Duplicates are dropped.
3. **Optimistic Local Echo**: When local user sends:
   - Message is immediately appended to state with `isLocal: true`.
   - If `publishData` fails or room disconnects, message is marked with `status: 'failed'` and visual retry indicator.
4. **Memory Bound**: Maximum 200 messages retained in memory (`messages.slice(-200)`). Strictly in React state.
5. **No Reconnection Retransmission**: When a dropped participant reconnects, previously queued messages are not flushed.
6. **Incoming Rate Limiting**: If a single participant sends $> 10$ messages per second, subsequent packets are dropped.
7. **Unread Counter**: Increments on remote messages when `isChatOpen === false`; resets to `0` when `isChatOpen` becomes `true`.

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
4. **Visual Concurrency Cap**: Maximum 30 active rendered reactions. If 100 reactions arrive in rapid succession, excess visual items are dropped immediately to protect frame rates and prevent animation queues.
5. **Animation & Accessibility**: Rendered in `FloatingReactionsOverlay`:
   - Positioned fixed across viewport (`pointer-events-none`).
   - CSS animation `animate-float-up`: moves `translateY(0)` to `translateY(-180px)`, opacity `1` to `0`.
   - Respects `@media (prefers-reduced-motion)` by fading in place without translational motion.
6. **Timer Cleanup**: A 3.5s `setTimeout` removes the reaction from the array. Unmounting cleanly clears all pending timers.

---

## 5. Google Calendar Scheduling Architecture

### 5.1 URL Generator Specification (`utils/calendar.ts`)
Google Calendar exposes a prefilled event template URL:
`https://calendar.google.com/calendar/render?action=TEMPLATE&text={title}&dates={startISO}/{endISO}&details={details}&location={location}`

#### Timezone & ISO UTC Conversion Algorithm:
1. **Inputs**: Selected Date (`YYYY-MM-DD`), Selected Time (`HH:mm`), and Duration in minutes.
2. **Local Date Construction**: Constructed as local `Date` (`new Date(year, month - 1, day, hours, minutes)`), ensuring that timezone offsets and Daylight Saving Time (DST) transitions are natively respected.
3. **UTC Formatting**: Converted explicitly using `toISOString()` stripped of symbols (`replace(/[-:]/g, '').split('.')[0] + 'Z'`). This guarantees the event falls on the exact intended calendar moment globally without off-by-one day bugs.
4. **UI Semantics**: The UI button clearly states **"Add to Google Calendar"** and explains that the event is finalized on Google's platform, avoiding any false claim of local completion.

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

