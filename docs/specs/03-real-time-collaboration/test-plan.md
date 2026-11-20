# Test Plan: Real-Time Collaboration & Scheduling

## 1. Test Strategy Overview

Milestone 3 verification uses a multi-tier testing pyramid:
1. **Protocol Unit Tests**: Schema validation, boundary tests, malformed payload rejection, identity matching.
2. **Hook Unit Tests**: `useMeetingChat` and `useMeetingReactions` state machines, unread counting, timer cleanup.
3. **Calendar Utility Tests**: ISO UTC date format calculations, URL parameter encoding, duration additions, past-date validation.
4. **Component Tests**: Chat panel accessibility, input behavior, floating reaction animations.
5. **Multi-Browser Live SFU Verification**: Genuine two-client automated tests using Google Chrome on LiveKit Cloud.

---

## 2. Unit Test Matrix

### 2.1 Collaboration Protocol (`collaborationProtocol.test.ts`)
- `UT-PROT-01`: Validates valid chat message payload.
- `UT-PROT-02`: Rejects chat message with empty or whitespace-only text.
- `UT-PROT-03`: Rejects chat message exceeding 500 characters.
- `UT-PROT-04`: Rejects unsupported protocol version (`version !== 1`).
- `UT-PROT-05`: Rejects unknown message type.
- `UT-PROT-06`: Validates allowed emojis (`👍`, `👏`, `❤️`, `😂`, `😮`, `🎉`).
- `UT-PROT-07`: Rejects unapproved emojis (e.g. horror emojis, random symbols).
- `UT-PROT-08`: Encodes and decodes Uint8Array byte payloads correctly.
- `UT-PROT-09`: Handles corrupted JSON bytes gracefully without throwing.

### 2.2 Google Calendar URL Generator (`calendar.test.ts`)
- `UT-CAL-01`: Generates valid Google Calendar prefilled URL with UTC formatted start/end times.
- `UT-CAL-02`: Correctly calculates end time from start time and duration (e.g. 45 min).
- `UT-CAL-03`: Encodes meeting title, description, and location URL properly.
- `UT-CAL-04`: Injects valid OMEN `/room/:uuid` link into location and description.
- `UT-CAL-05`: Generates preformatted text for clipboard copying.

### 2.3 Ephemeral Chat Hook (`useMeetingChat.test.ts`)
- `UT-CHAT-01`: Sends message via `publishData` with `reliable: true` and appends to local messages.
- `UT-CHAT-02`: Receives remote message via `RoomEvent.DataReceived` and increments unread count when chat is closed.
- `UT-CHAT-03`: Resets unread count to 0 when chat is opened.
- `UT-CHAT-04`: Bounds in-memory message history at 200 messages (oldest dropped).
- `UT-CHAT-05`: Disallows sending when room is disconnected or reconnecting.
- `UT-CHAT-06`: Overrides spoofed sender identity with actual LiveKit remote participant identity.

### 2.4 Floating Reactions Hook (`useMeetingReactions.test.ts`)
- `UT-RXN-01`: Publishes reaction with `reliable: false` and adds to active reactions.
- `UT-RXN-02`: Receives remote reaction and adds to floating queue.
- `UT-RXN-03`: Automatically removes reaction after 3.5 seconds.
- `UT-RXN-04`: Caps active reactions at 30 simultaneous elements.
- `UT-RXN-05`: Cleans up all pending timers on unmount.

---

## 3. Automated Live SFU Two-Browser Verification Matrix

Using `platform/scripts/verify-two-browsers-sfu.mjs`:
- `E2E-COL-01`: Alice sends "Hello Bob!" -> Bob receives message with Alice's name and timestamp within 1 second.
- `E2E-COL-02`: Bob replies "Hey Alice!" -> Alice receives message with Bob's name.
- `E2E-COL-03`: Alice triggers "🎉" reaction -> Bob's client renders floating celebration reaction.
- `E2E-COL-04`: Bob triggers "👍" reaction -> Alice's client renders floating thumbs up reaction.
- `E2E-COL-05`: Late joiner Charlie enters room -> verifies zero previous chat history is received (ephemeral session integrity).
- `E2E-COL-06`: All participants leave -> confirms zero messages remain in memory or storage.

---

## 4. Regression Test Gate

All 17 existing test suites (58 tests) from Milestones 1 and 2 must continue to pass with 100% pass rate:
```bash
npm run typecheck --prefix platform
npm run test --prefix platform
npm run build --prefix platform
```
Zero regressions allowed.

