# Test Plan: Meeting Room & Core Media Infrastructure

## 1. Unit Testing Scenarios (Vitest)

Unit tests execute 100% offline via `npm run test --prefix platform`.

### 1.1 Meeting UUID & URL Validation (`uuid.test.ts`)
- [ ] **UT-UUID-01:** Validates standard UUID v4 strings (e.g. `f47ac10b-58cc-4372-a567-0e02b2c3d479`) as valid.
- [ ] **UT-UUID-02:** Rejects non-UUID strings (e.g. `test-room`, `12345`, `../../../etc/passwd`).
- [ ] **UT-UUID-03:** Extracts raw UUID from full meeting URLs (e.g. `http://localhost:5173/room/f47ac10b-...`).
- [ ] **UT-UUID-04:** Trims whitespace and handles uppercase vs lowercase hex characters symmetrically.

### 1.2 Routing State Transitions (`useRoomRouter.test.ts`)
- [ ] **UT-ROUT-01:** Returns `view: 'home'` and `meetingId: null` when pathname is `/`.
- [ ] **UT-ROUT-02:** Returns `view: 'room'` and parsed `meetingId` when pathname is `/room/<uuid>`.
- [ ] **UT-ROUT-03:** `navigateToRoom(uuid)` calls `history.pushState` with the proper URL and updates view state.
- [ ] **UT-ROUT-04:** `navigateToHome()` resets path to `/` and sets view to `home`.

### 1.3 Centralized Cleanup Coordinator Idempotency (`mediaCleanup.test.ts`)
- [ ] **UT-CLN-01:** Iterates through all 7 resource types and invokes their respective stop/close/disconnect methods.
- [ ] **UT-CLN-02:** Calling `disconnectAndCleanup()` twice in succession executes disposal logic exactly once and ignores the second invocation without throwing errors.
- [ ] **UT-CLN-03:** Handles missing or null resources gracefully (e.g. only audioContext exists, room is null).

### 1.4 Audio Output Device Feature Detection (`useAudioOutputSupport.test.ts`)
- [ ] **UT-SINK-01:** Returns `true` when `'setSinkId' in HTMLMediaElement.prototype` is present.
- [ ] **UT-SINK-02:** Returns `false` without crashing when `setSinkId` is undefined.

---

## 2. Integration Testing Scenarios

### 2.1 Backend Token & Single Source of Truth (`token.test.ts`)
- [ ] **IT-TOK-01:** Verifies `POST /api/token` returns `{ success: true, token, identity, room, expiresIn, wsUrl }`.
- [ ] **IT-TOK-02:** Verifies `wsUrl` matches configured `LIVEKIT_URL` from backend environment.
- [ ] **IT-TOK-03:** Verifies offline JWT claims maintain explicit `TrackSource.CAMERA`, `MICROPHONE`, `SCREEN_SHARE`.

### 2.2 Client Token Negotiation (`api.test.ts`)
- [ ] **IT-API-01:** `requestMeetingToken` transmits valid payload and parses response including `wsUrl`.
- [ ] **IT-API-02:** Catches HTTP 429 and throws typed `ApiError` with code `RATE_LIMIT_EXCEEDED`.
- [ ] **IT-API-03:** Catches HTTP 400 validation errors and extracts specific field violation messages.

---

## 3. Comprehensive Meeting Lifecycle Test Matrix

The following matrix covers real-world lifecycle transitions, edge cases, and failure scenarios.

### 3.1 Meeting Lifecycle Transitions
- [ ] **LC-01 (Host Leaves Call):** Host creates meeting, joins, and clicks "Leave". Host returns to Home view; camera LED turns off immediately.
- [ ] **LC-02 (Guest Leaves Call):** Guest joins active meeting and leaves. Host's screen immediately removes Guest tile without UI freeze.
- [ ] **LC-03 (Browser Refresh in Lobby):** User refreshes browser while in `/room/<uuid>` lobby. Page reloads cleanly back into lobby with device previews re-initialized.
- [ ] **LC-04 (Browser Refresh Mid-Meeting):** User refreshes during an active call. `beforeunload` disconnects old session; user reloads into Lobby and can rejoin.
- [ ] **LC-05 (Invalid Meeting ID Routing):** User navigates to `/room/invalid-code`. Client displays validation error card and redirects to Home without making any backend API calls.
- [ ] **LC-06 (Rapid Join/Leave Thrashing):** User clicks "Join" then immediately "Leave" repeatedly. State transitions resolve cleanly; no memory leaks or unhandled promise rejections occur.
- [ ] **LC-07 (Navigating Away Mid-Connection):** User clicks browser "Back" button while LiveKit is in `connecting` state. Room connection cancels cleanly; no orphaned audio elements remain.
- [ ] **LC-08 (Duplicate Cleanup Safety):** Trigger `disconnectAndCleanup()` manually via leave button, followed by component unmount, followed by `beforeunload`. Verify zero duplicate execution or console warnings.

### 3.2 Media & Device Lifecycle Transitions
- [ ] **MED-01 (Camera Perm Revoked Mid-Call):** User revokes camera access in browser site settings during active call. System catches track ending, falls back to initials avatar, and keeps microphone active.
- [ ] **MED-02 (Mic Perm Revoked Mid-Call):** User revokes mic access in browser settings during call. System mutes track and notifies remote participants.
- [ ] **MED-03 (USB Device Unplugged Mid-Call):** Active USB webcam or headset is disconnected while streaming. LiveKit `MediaDevicesChanged` listener catches the drop, falls back to default system device, and displays notification toast.
- [ ] **MED-04 (Device Switching While Publishing):** User switches from Camera A to Camera B via in-meeting settings modal. Remote participants see seamless transition to Camera B feed without dropping call.
- [ ] **MED-05 (Enable Camera After Joining Audio-Only):** User joins with camera disabled (initialVideo = false), then clicks "Enable Camera" in meeting. Camera track publishes cleanly and video appears on remote screens.
- [ ] **MED-06 (Enable Mic After Joining Muted):** User joins muted (initialAudio = false), then clicks "Unmute". Microphone unpublishes mute state and audio flows bidirectionally.

### 3.3 Network & Server Resilience
- [ ] **NET-01 (Temporary Network Drop & Recovery):** Temporarily disconnect Wi-Fi for 4 seconds during active call. LiveKit transitions to `ConnectionState.Reconnecting`; non-blocking amber banner appears in UI. Upon Wi-Fi reconnection, state transitions to `Connected` and banner clears.
- [ ] **NET-02 (Permanent Network Disconnection):** Disconnect network until LiveKit reaches reconnect timeout. Client transitions to `Disconnected` view displaying: "Connection lost. Rejoin Meeting" button.
- [ ] **NET-03 (Backend Unavailable During Token Fetch):** Simulate backend offline when user clicks "Join". Client catches fetch failure and displays: "Unable to reach token service. [Retry]".
- [ ] **NET-04 (LiveKit Cloud Unavailable):** Provide unreachable LiveKit URL. Client catches connection failure, cleans up media preview, and displays actionable error prompt.

### 3.4 Screen Sharing Edge Cases
- [ ] **SCR-01 (Browser Native "Stop Sharing" Bar):** User clicks Chrome/Edge floating native "Stop sharing" bar. `mediaStreamTrack.onended` intercepts the event, calls `stopScreenShare()`, and restores the grid layout without recursion.
- [ ] **SCR-02 (OMEN Toolbar "Stop Sharing" Button):** User clicks OMEN control bar button. Screen sharing stops and remote layout restores to standard grid.
- [ ] **SCR-03 (Screen Share Permission Cancelled):** User clicks "Share Screen", then clicks "Cancel" in browser window picker. Catch `NotAllowedError` silently; active camera video continues uninterrupted.
- [ ] **SCR-04 (Presenter Disconnects While Sharing):** Presenter closes browser tab while actively sharing screen. Remote participants see stage layout collapse back to standard grid without orphaned screenshare tile.

---

## 4. Critical Acceptance Multi-Participant Test

### Setup:
- Backend running on `http://localhost:3001` with genuine LiveKit credentials.
- Frontend running on `http://localhost:5173`.
- Window A: Chrome standard (Host).
- Window B: Chrome Incognito / Edge (Guest).

### Execution:
1. **Window A:** Click "Start Instant Meeting", enter `"Host Vicky"`, verify camera preview and mic meter, click "Join Meeting".
2. **Window B:** Open meeting link, enter `"Guest Alex"`, verify hardware fallback options, click "Join Meeting".
3. **Audio/Video:** Confirm bidirectional video rendering and clear audio communication.
4. **Speaker Highlighting:** Host speaks -> Host's tile pulses with emerald border on Guest's screen.
5. **Mute Synchronization:** Host clicks "Mute" and "Disable Camera". Guest sees muted badge and initials avatar.
6. **Screen Share:** Guest shares screen. Host sees dominant stage view ($\ge 75\%$ viewport) with collapsed filmstrip.
7. **Clean Exit:** Host clicks "Leave". Host's webcam LED shuts off immediately. Guest sees Host tile vanish without ghosting.
