# Milestone 4 Architectural Design: Production Hardening, E2E & Performance

## 1. System Architecture Overview

Milestone 4 wraps the existing Milestone 1–3 components into an enterprise-grade production shell featuring Error Boundaries, Code-Split Lazy Bundling, WCAG Focus Management, and Automated E2E Test Harnesses.

```
+-----------------------------------------------------------------------------------------+
|                                    Root App Container                                   |
|                                                                                         |
|  +-----------------------------------------------------------------------------------+  |
|  |                    Top-Level Error Boundary (App-Level)                          |  |
|  |  +-----------------------------------------------------------------------------+  |  |
|  |  |                        Meeting Router (React.lazy / Suspense)               |  |  |
|  |  |  +-----------------------------------------------------------------------+  |  |  |
|  |  |  |                      HomeView / Pre-Join LobbyView                     |  |  |  |
|  |  |  |  - Hardware Detection & Classification Matrix (Allowed / Denied)      |  |  |  |
|  |  |  +-----------------------------------------------------------------------+  |  |  |
|  |  |  |                    Room Connection & Control Container                |  |  |  |
|  |  |  |  +-----------------------------------------------------------------+  |  |  |  |
|  |  |  |  |             Stage Error Boundary (Scoped Component)             |  |  |  |  |
|  |  |  |  |  - Adaptive Video Grid (1-col mobile, 2-col tablet, auto desk)   |  |  |  |  |
|  |  |  |  |  - Screen Share Stage with native onended recovery             |  |  |  |  |
|  |  |  |  |  - Floating Reactions Overlay                                  |  |  |  |  |
|  |  |  |  |  - Recovery Card (Preserves meetingId, resets stage)            |  |  |  |  |
|  |  |  |  +-----------------------------------------------------------------+  |  |  |  |
|  |  |  |  |             Meeting Controls Bar (WCAG AA Keyboard Nav)         |  |  |  |  |
|  |  |  |  |  - Mute/Camera live state announcements (aria-live="polite")    |  |  |  |  |
|  |  |  |  +-----------------------------------------------------------------+  |  |  |  |
|  |  |  |  |      [React.lazy / Suspense Split Chunks]                       |  |  |  |  |
|  |  |  |  |      - ChatPanel (100dvh mobile drawer, focus trapped)           |  |  |  |  |
|  |  |  |  |      - DeviceSettingsModal (Lazy chunk, Esc dismiss)            |  |  |  |  |
|  |  |  |  |      - ScheduleMeetingModal (Lazy chunk, Esc dismiss)           |  |  |  |  |
|  |  |  |  +-----------------------------------------------------------------+  |  |  |  |
|  |  |  +-----------------------------------------------------------------------+  |  |  |
|  |  +-----------------------------------------------------------------------------+  |  |
|  +-----------------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------------+
```

---

## 2. Error Boundary Architecture & Failure Handling

### 2.1 Boundary Hierarchy & Responsibility Separation
1. **Application-Level Boundary (`ErrorBoundary.tsx`)**:
   - **Scope:** Surrounds root router and view layout.
   - **Trigger:** Catches unhandled exceptions during top-level rendering or component lifecycles.
   - **Hardware Action:** Calls `mediaCleanupCoordinator.stopAllTracks()` immediately to guarantee user camera privacy LEDs turn off if the app crashes.
   - **Recovery Action:** Renders a fatal error screen with "Reload Room" and "Return Home".
2. **Stage-Level Boundary (`StageErrorBoundary.tsx`)**:
   - **Scope:** Wraps exclusively `<VideoGrid />` and `<ScreenShareStage />`.
   - **Trigger:** Catches unexpected WebGL, video element, or participant metadata rendering crashes.
   - **Preservation:** The surrounding `<MeetingControls />`, data channel connection, and `<ChatPanel />` remain fully active and interactive.
   - **Recovery Action:** Renders an inline stage recovery card with "Reset Stage". Clicking "Reset Stage" clears the error boundary state and remounts the video grid without disconnecting from the LiveKit room.
3. **Explicit Handling of Asynchronous & Non-Render Errors (Crucial Caution)**:
   - React Error Boundaries **do NOT** catch asynchronous errors, rejected promises, event handlers, or background WebSocket failures.
   - The Error Boundary must never replace dedicated, localized error handling:
     - API calls (`POST /api/token`) must retain explicit `try/catch` and structured error state mapping.
     - Device access (`getUserMedia`, `enumerateDevices`) must retain hardware error classification.
     - Media operations (`switchActiveDevice`, `setScreenShareEnabled`) must retain localized rollback handlers.
     - LiveKit connection callbacks and data channels must retain event listeners (`RoomEvent.Disconnected`, `RoomEvent.Reconnecting`).

---

## 3. Network Disruption & Reconnection Architecture

The platform architecture defines 3 distinct levels of connection failure handling:

```
+-----------------------------------------------------------------------------------------+
|                                    Connection Engine                                    |
|                                                                                         |
|  [State: Connected]                                                                     |
|          │                                                                              |
|          ▼ (Network Drop / Packet Loss)                                                 |
|  [State: Reconnecting] ──────────► UI: "Reconnecting..." badge appears                  |
|          │                         Media: Local tracks preserved in memory              |
|          │                         Data: Chat history preserved, incoming paused        |
|          │                                                                              |
|          ├─────────────────────────────────────────────────┐                            |
|          ▼ (Within 15s Timeout)                            ▼ (Exceeds 15s Timeout)      |
|  [State: Connected (Recovered)]                 [State: Disconnected (Fatal)]           |
|  - WebRTC ICE restart completes                 - Connection teardown executed          |
|  - Subscriptions renegotiated                   - Actionable Recovery Dialog:           |
|  - Chat & reactions resume                      - "Rejoin Room" / "Return Home"         |
+-----------------------------------------------------------------------------------------+
```

### Distinction Between Test Layers (WebRTC Reconnection Caution):
- **`page.setOffline(true)` Limitations:** Playwright's browser offline simulation drops Chrome's simulated network adapter, which reliably tests whether the UI reflects connection state transitions (`reconnecting` -> `connected`). However, it does **not** prove WebRTC ICE renegotiation or SFU media recovery over real network interfaces.
- **Strict Evidence Boundaries:**
  1. **E2E Playwright Tests:** Verify deterministic UI state transitions, offline badge rendering, and event handling under simulated browser offline mode. Reports must explicitly classify this as *simulated browser offline verification*.
  2. **Live SFU Tests (`verify-two-browsers-sfu.mjs`):** Verify real WebRTC peer connection liveliness and actual track delivery across separate physical browser processes over LiveKit Cloud.

---

## 4. Performance Budget & Dependency-Aware Chunking Strategy

### 4.1 Dependency-Aware Chunking Rules (Avoid Oversplitting)
Indiscriminate chunk splitting can introduce circular dependencies, duplicated React/LiveKit runtimes across multiple chunks, excessive HTTP round-trips, and an overall larger total payload. 

**Mandatory Chunking Safeguards:**
1. **Single React Runtime:** `react` and `react-dom` must be locked strictly to a single vendor chunk (`vendor-react`) to prevent duplicate instances of React context or hook dispatcher collisions.
2. **Cohesive LiveKit SDK:** `@livekit/components-react` and `livekit-client` must remain co-located in `vendor-livekit` to prevent circular import loops between the components and the client engine.
3. **Modal Isolation:** Code splitting is applied exclusively at top-level modal boundaries (`DeviceSettingsModal`, `ScheduleMeetingModal`) where user interaction is strictly on-demand.
4. **Net Payload Audit:** The post-build verification script must compare total bundle payload against the un-split baseline (`1,039.79 kB raw / 290.64 kB gzip`) to ensure code-splitting reduces or maintains total transfer size.

---

## 4. Accessibility (WCAG 2.1 AA) Architecture

### 4.1 Focus Management & Modal Trapping (`useFocusTrap.ts`)
```typescript
export function useFocusTrap(isOpen: boolean, containerRef: React.RefObject<HTMLElement>, triggerRef?: React.RefObject<HTMLElement>) {
  useEffect(() => {
    if (!isOpen || !containerRef.current) return;
    const container = containerRef.current;
    const focusableElements = container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusableElements.length === 0) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    firstElement.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      triggerRef?.current?.focus();
    };
  }, [isOpen, containerRef, triggerRef]);
}
```

### 4.2 ARIA Live Regions
```tsx
{/* Live Region in ChatPanel.tsx */}
<div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
  {latestAnnouncement}
</div>
```

---

## 5. Performance Budget & Measurement Methodology

### 5.1 Measured Baseline (Un-Split Production Build)
```
dist/assets/index-Bfx1GaLy.css     33.35 kB │ gzip:   6.41 kB
dist/assets/index-BaQYneoL.js   1,039.79 kB │ gzip: 290.64 kB
(!) Some chunks are larger than 500 kB after minification.
```

### 5.2 Target Budgets & Measurement Rules

| Metric | Target Threshold | Measurement Tool | Scope & Rules |
| :--- | :--- | :--- | :--- |
| **Individual JS Chunk** | **< 500 kB uncompressed** | `vite build` asset report | Applies to every `.js` chunk generated in `dist/assets/`. Eliminates Vite chunk warning. |
| **Initial Home JS Payload** | **< 350 kB raw / < 110 kB gzip** | Network transfer on `/` | Only scripts required to render `HomeView` and generate room UUIDs. |
| **Total In-Call JS Payload** | **< 1,100 kB raw / < 310 kB gzip** | Cumulative JS on `/room/:id` | Total scripts downloaded to participate in a live video call. |
| **Lazy Modal JS Payloads** | **< 100 kB raw per modal** | Network transfer on modal open | `DeviceSettingsModal` and `ScheduleMeetingModal` chunks. |
| **Total CSS Payload** | **< 50 kB raw / < 10 kB gzip** | `dist/assets/*.css` stat | Single pruned Tailwind stylesheet. |

### 5.3 Automated Budget Enforcement Script
A custom build validation script (`platform/scripts/verify-bundle-budgets.mjs`) will run post-build to read `dist/assets/`, execute `zlib.gzipSync()`, and assert that every metric satisfies the budget thresholds (exit code 1 if violated).
