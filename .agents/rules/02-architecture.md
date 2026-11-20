# Rule 2: Architecture

## Approved Technology Stack
- **Frontend Framework:** React 18 / 19 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **Real-Time Media & WebRTC:** LiveKit Client SDK (`livekit-client`, `@livekit/components-react`)
- **Backend / Token Service:** Node.js + Express (or fast lightweight endpoint)
- **Token Signing:** LiveKit Server SDK (`livekit-server-sdk`)
- **Schema Validation:** Zod
- **Testing:** Vitest (unit/integration) + Playwright (E2E)

## Architecture Principles
1. **Zero Database / Ephemeral State:**
   - No user registrations, passwords, or persistent account databases for Layer 1.
   - Meeting IDs are UUIDs. Meeting state and chat exist only during the live session via LiveKit rooms and data packets.
2. **Backend Boundaries:**
   - The backend server exists exclusively to authenticate meeting room requests and mint secure LiveKit JWT tokens using server-held credentials (`LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`).
   - The token server never touches raw WebRTC media streams; LiveKit Cloud SFU handles all media distribution.
3. **Frontend Boundaries:**
   - Single-Page Application (SPA) inside `platform/` organized into clear layers:
     - `components/`: UI components (controls, video grid, participant tiles, chat sidebar, device selector).
     - `hooks/`: Encapsulated hooks for room state, device management, and media tracks.
     - `services/`: API client for token retrieval and utility services.
     - `types/`: Shared TypeScript domain models.
4. **State Management:**
   - LiveKit room state managed through LiveKit React components/hooks and local component state.
   - No complex global state stores unless strictly necessitated.
5. **Architectural Decisions Rule:**
   - Any architectural change or dependency addition must be documented in `docs/DECISIONS.md`.

