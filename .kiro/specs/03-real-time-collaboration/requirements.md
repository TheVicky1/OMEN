# Requirements: Real-Time Collaboration & Scheduling

## 1. Introduction & Context

OMEN Milestone 3 introduces real-time ephemeral collaboration and calendar scheduling on top of the validated LiveKit Cloud SFU audio/video foundation established in Milestones 1 and 2. 

The application remains guest-based and strictly ephemeral:
- Zero authentication, zero databases, zero message history APIs.
- Chat and reaction transport utilizes LiveKit's WebRTC data channels (`DataPacket_Kind.RELIABLE` for chat, `DataPacket_Kind.LOSSY` for floating reactions).
- Scheduling utilizes Google Calendar prefilled template URLs (`calendar.google.com/calendar/render?action=TEMPLATE`) requiring zero OAuth, zero Google API credentials, and zero backend scheduling database.
- Protected area `omen-landing/` remains untouched.

---

## 2. User Stories

### 2.1 Ephemeral In-Meeting Chat
- **US-CHAT-01**: As a meeting participant, I want to send text messages to everyone in the room so that we can share links and notes without talking over each other.
- **US-CHAT-02**: As a meeting participant, I want to clearly distinguish my messages from remote participants' messages, with sender names and timestamps.
- **US-CHAT-03**: As a meeting participant, I want a toggleable chat panel that does not obscure active video speakers or screen presentations.
- **US-CHAT-04**: As a privacy-conscious user, I want all chat messages to be strictly ephemeral—existing only in active client memory—so that no records are stored in databases, logs, or local storage after the call.
- **US-CHAT-05**: As a late joiner, I must not receive prior messages sent before I joined, maintaining strict WebRTC session semantics.

### 2.2 Floating Emoji Reactions
- **US-RXN-01**: As a meeting participant, I want to send instant emoji reactions (👍, 👏, ❤️, 😂, 😮, 🎉) via a quick-access picker.
- **US-RXN-02**: As a participant, I want reactions from myself and others to float gracefully upward on screen and automatically disappear after a short duration.
- **US-RXN-03**: As a user with motion sensitivities, I want floating reaction animations to respect `prefers-reduced-motion` settings.

### 2.3 Google Calendar Scheduling
- **US-SCHED-01**: As a meeting host, I want to schedule a future OMEN meeting from the Home view or meeting room by specifying a title, date, start time, and duration.
- **US-SCHED-02**: As a host, clicking "Add to Google Calendar" should open Google Calendar with prefilled meeting title, time range, description, and valid OMEN meeting link (`/room/:uuid`).
- **US-SCHED-03**: As a user who does not use Google Calendar, I want an instant "Copy Meeting Invite" button with preformatted text containing the link and details.

---

## 3. Functional Requirements

### 3.1 Data Channel Protocol (`REQ-PROT`)
- **REQ-PROT-01**: The system shall define a strongly typed, versioned data protocol (`OMEN_DATA_PROTOCOL_V1 = 1`).
- **REQ-PROT-02**: The protocol shall differentiate between `chat_message` and `emoji_reaction` payloads via a discriminated union.
- **REQ-PROT-03**: Payloads shall be serialized as JSON over `Uint8Array` byte buffers using LiveKit data channel transport.
- **REQ-PROT-04**: Chat messages shall use `reliable: true` (`DataPacket_Kind.RELIABLE`).
- **REQ-PROT-05**: Emoji reactions shall use `reliable: false` (`DataPacket_Kind.LOSSY`) to prioritize low latency over guaranteed delivery.
- **REQ-PROT-06**: All incoming packets shall be strictly validated using Zod schemas. Malformed or unrecognized payloads shall be dropped silently without crashing the application.

### 3.2 Chat Functionality (`REQ-CHAT`)
- **REQ-CHAT-01**: The chat input shall reject empty or whitespace-only messages.
- **REQ-CHAT-02**: Maximum message length shall be enforced at 500 characters.
- **REQ-CHAT-03**: The chat message schema shall include:
  - `id`: Unique UUID v4 string.
  - `version`: Protocol version number (1).
  - `type`: `'chat_message'`.
  - `senderIdentity`: LiveKit participant identity.
  - `senderName`: Display name (1–32 characters).
  - `text`: Message content (1–500 characters).
  - `timestamp`: Epoch milliseconds integer.
- **REQ-CHAT-04**: Messages shall be rendered safely with text escaping (zero `dangerouslySetInnerHTML`).
- **REQ-CHAT-05**: In-memory message history shall be bounded at a maximum of 200 messages to prevent unbounded memory growth.
- **REQ-CHAT-06**: Sending messages shall be disabled when the LiveKit room connection state is not `Connected`.
- **REQ-CHAT-07**: The chat panel toggle in `MeetingControls` shall display an unread message badge when the panel is closed.

### 3.3 Floating Reactions (`REQ-RXN`)
- **REQ-RXN-01**: The reaction set shall be strictly limited to: `👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`. Any other emoji values received over the wire shall be rejected.
- **REQ-RXN-02**: The reaction event schema shall include:
  - `id`: Unique UUID v4 string.
  - `version`: Protocol version number (1).
  - `type`: `'emoji_reaction'`.
  - `senderIdentity`: LiveKit participant identity.
  - `senderName`: Display name.
  - `emoji`: One of the 6 allowed emojis.
  - `timestamp`: Epoch milliseconds integer.
- **REQ-RXN-03**: Floating reactions shall automatically expire and unmount from DOM after 3.5 seconds.
- **REQ-RXN-04**: Active floating reactions shall be capped at 30 concurrent DOM elements to avoid GPU/DOM thrashing.
- **REQ-RXN-05**: The floating reactions overlay shall be non-interactive (`pointer-events-none`) and render above video tiles but below control modals and toolbars.

### 3.4 Google Calendar Scheduling (`REQ-SCHED`)
- **REQ-SCHED-01**: The scheduling modal shall support input for: Title (default: "OMEN Meeting"), Date (date picker, past dates blocked), Start Time (time picker), Duration (15, 30, 45, 60, 90, 120 minutes), and optional Description.
- **REQ-SCHED-02**: The generated Google Calendar URL format shall be:
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=<TITLE>&dates=<START_ISO>/<END_ISO>&details=<DETAILS>&location=<MEETING_URL>`
- **REQ-SCHED-03**: Dates shall be calculated explicitly in UTC format (`YYYYMMDDTHHmmssZ`) based on user's selected date, time, duration, and local timezone offset.
- **REQ-SCHED-04**: The generated OMEN meeting URL must be a valid UUID v4 room link (`https://<domain>/room/<uuid>`).
- **REQ-SCHED-05**: The modal shall provide an instant "Copy Invite Details" button that copies formatted invite text to clipboard.

---

## 4. Non-Functional Requirements

- **NFR-SEC-01 (Zero Trust Identities)**: The application shall verify that incoming data packets originate from valid LiveKit remote participants and reject packets claiming identities of other participants.
- **NFR-SEC-02 (Zero Persistence)**: Under no circumstances shall messages or reactions be written to `localStorage`, `sessionStorage`, `indexedDB`, or backend files/databases.
- **NFR-PERF-01 (Zero Media Interference)**: Data channel publishing must never block WebRTC audio or video encoding pipelines.
- **NFR-PERF-02 (Timer & Subscription Cleanup)**: All reaction expiration timers and LiveKit event listeners must be cleaned up on React component unmount or room leave.
- **NFR-A11Y-01 (Accessibility)**: All emoji triggers and chat controls must have accessible ARIA labels, keyboard focus rings, and screen-reader announcements (`aria-live="polite"` for new chat messages).
