<div id="top"></div>

<div align="center">
<img src="./omen-logo.png" alt="OMEN Logo" width="100" height="100" />

# OMEN

**A Real-Time Video Conferencing Platform with a Hidden Horror Engine.**  
*The meeting was never private.*

<br />

[![Live App](https://img.shields.io/badge/Live_App-Coming_Soon-000000.svg?style=for-the-badge&logo=vercel&logoColor=white&color=ff5555)](https://omen.video)
[![License: MIT](https://img.shields.io/badge/License-MIT-d4af37.svg?style=for-the-badge)](LICENSE)
[![React](https://img.shields.io/badge/React-19.2-050505.svg?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-050505.svg?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-050505.svg?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-050505.svg?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![LiveKit](https://img.shields.io/badge/LiveKit-WebRTC-050505.svg?style=for-the-badge&logo=signal&logoColor=3ECF8E)](https://livekit.io/)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-050505.svg?style=for-the-badge&logo=node.js&logoColor=339933)](https://nodejs.org/)

<br />

> 🎥 **Video Conferencing Reimagined** — Instant meetings, no accounts, real-time collaboration.  
> 👻 **The Horror Layer** — Coming in Layer 2 — supernatural meeting effects for those who dare.

<br />

[Features](#core-features) · [Quick Start](#quick-start) · [Architecture](#architecture) · [Contributing](#contributing) · [Layer 2 Preview](#layer-2-the-horror-experience)

</div>

---

<div align="center">
  <h2>About</h2>
</div>

Most video conferencing platforms are either **too corporate** (complex enterprise features you never use) or **too basic** (lacking the polish and reliability you need). And none of them are, well... *interesting*.

**OMEN** is an open-source **modern video conferencing platform** built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **LiveKit** that combines the reliability of enterprise-grade video calls with a hidden Layer 2 horror experience.

### The Two-Layer Philosophy

**Layer 1 — Core Conferencing (Current)**
- Instant UUID-based meeting creation and joining
- Guest participation (no accounts, no friction)
- Real-time audio and video via WebRTC/LiveKit
- Screen sharing, chat, and standard reactions
- Meeting scheduling with Google Calendar integration
- Clean, professional interface that works

**Layer 2 — The Horror Experience (Coming Soon)**
- A hidden supernatural layer beneath the meetings
- Interactive horror effects that participants can trigger
- Shared supernatural experiences during calls
- *The meeting was never private.*

### Foundational Principles

1. **Frictionless Entry**: No accounts, no passwords, no barriers. Generate a link and start meeting.
2. **Professional Grade**: Reliable audio/video, active speaker detection, proper media permissions handling.
3. **Guest-First Privacy**: No user data stored, no databases, no tracking.
4. **Open Source Transparency**: All code visible, contributions welcomed.
5. **Layered Surprise**: Professional surface with a hidden depth for those who know where to look.

---

<div align="center">
  <h2>Core Features</h2>
</div>

| Feature | Description | Status |
| :--- | :--- | :--- |
| **Instant Meetings** | Create UUID-based meetings with one click. Shareable links instantly. | ✅ Complete |
| **Guest Participation** | Join with just a display name. No accounts, no friction. | ✅ Complete |
| **Real-Time Audio/Video** | Crystal-clear WebRTC audio and video via LiveKit Cloud. | ✅ Complete |
| **Screen Sharing** | Share your screen, window, or browser tab with meeting participants. | ✅ Complete |
| **Real-Time Chat** | Ephemeral in-meeting chat. Messages vanish when the meeting ends. | ✅ Complete |
| **Standard Reactions** | Express yourself with conventional reactions (👍 ❤️ 🎉). | ✅ Complete |
| **Meeting Scheduling** | Schedule meetings with Google Calendar prefilled event URLs. | ✅ Complete |
| **Device Selection** | Choose your preferred camera and microphone from available options. | ✅ In Progress |
| **Active Speaker Detection** | Dynamic layout highlighting who's currently speaking. | ✅ In Progress |
| **Horror Effects Layer** | *Layer 2* — A hidden supernatural experience beneath meetings. | 🔮 Planned |

---

<div align="center">
  <h2>Quick Start</h2>
</div>

### Prerequisites

- **Node.js**: `v20.x` (LTS recommended)
- **Package Manager**: `npm` (v10+) or `pnpm`
- **Git**: Installed and configured
- **LiveKit Account**: Get free credentials at [livekit.io](https://livekit.io)

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/TheVicky1/OMEN.git
cd OMEN

# 2. Navigate to meeting application
cd omen-meeting

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp backend/.env.example backend/.env.local
# Edit backend/.env.local with your LiveKit credentials

# 5. Start development servers
# Terminal 1 - Backend (Token Service)
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### Environment Variables

**Backend (`backend/.env.local`):**
```env
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
TOKEN_EXPIRATION_SECONDS=7200
RATE_LIMIT_MAX=5
RATE_LIMIT_WINDOW_MS=60000
```

**Frontend (`frontend/.env`):**
```env
VITE_LIVEKIT_URL=wss://your-project.livekit.cloud
VITE_API_URL=http://localhost:3001
```

Open [http://localhost:5173](http://localhost:5173) in your browser to access OMEN.

### Validation & Build

```bash
# Run TypeScript type check
npm run typecheck

# Run production build
npm run build
```

---

<div align="center">
  <h2>Architecture</h2>
</div>

OMEN enforces a clean separation between frontend and backend:

```
+-------------------------------------------------------------+
|                  Frontend (React + Vite)                    |
|  - Landing Page          - Meeting Lobby                    |
|  - Active Meeting UI     - Chat & Reactions Panel           |
|  - Device Selection      - Media Preview                    |
+-------------------------------------------------------------+
                               |
                  HTTP POST /api/token
                               |
+-------------------------------------------------------------+
|              Backend (Node.js + Express)                    |
|  - Token Generation (LiveKit Server SDK)                    |
|  - Rate Limiting (express-rate-limit)                       |
|  - Request Validation (Zod)                                 |
+-------------------------------------------------------------+
                               |
                  LiveKit Cloud (WebSocket)
                               |
+-------------------------------------------------------------+
|                 LiveKit Cloud Infrastructure                |
|  - WebRTC SFU              - Data Channels (Chat/Reactions) |
|  - Adaptive Streaming      - Automatic Reconnection          |
+-------------------------------------------------------------+
                               |
                  WebRTC Media Streams
                               |
+-------------------------------------------------------------+
|                      Participants                          |
|  - Audio/Video Tracks     - Screen Share                    |
|  - Data Messages          - Connection State                |
+-------------------------------------------------------------+
```

### Key Design Decisions

- **No Database**: Guest-based identity, no persistent user data
- **Server-Side Tokens**: LiveKit credentials never exposed to frontend
- **Ephemeral Chat**: Messages exist only during active meeting session
- **Bearer Links**: Meeting links function as bearer tokens — anyone with the link can join
- **Rate Limiting**: Configurable protection against token endpoint abuse

---

<div align="center">
  <h2>Project Structure</h2>
</div>

```
OMEN/
├── omen-landing/              # Marketing website (separate team)
├── omen-meeting/              # Core video conferencing application
│   ├── frontend/              # React + Vite application
│   │   ├── src/
│   │   │   ├── routes/        # Landing, Lobby, Meeting pages
│   │   │   ├── components/    # Reusable UI components
│   │   │   │   ├── ui/        # Button, Input, Modal, Spinner
│   │   │   │   ├── video/     # ParticipantTile, LocalPreview
│   │   │   │   ├── chat/      # ChatPanel, MessageList, MessageInput
│   │   │   │   └── controls/  # MeetingControls, DeviceSelector
│   │   │   ├── contexts/      # ParticipantContext, ChatContext
│   │   │   ├── hooks/         # useLiveKit, useChat, useMediaPreview
│   │   │   ├── services/      # api.ts, tokenService.ts
│   │   │   ├── utils/         # uuid.ts, media.ts
│   │   │   └── types/         # TypeScript definitions
│   │   └── ...
│   └── backend/               # Express + TypeScript token service
│       ├── src/
│       │   ├── server.ts      # Express server entry
│       │   ├── routes/        # Token endpoint
│       │   ├── middleware/    # Rate limiter, validation
│       │   └── utils/         # Token generator, validators
│       └── ...
├── omen-logo.png              # Project logo
├── README.md                  # This file
└── LICENSE                    # MIT License
```

---

<div align="center">
  <h2>Technology Stack</h2>
</div>

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | [React 19](https://react.dev/) + [Vite 6](https://vitejs.dev/) | UI rendering and fast development |
| **Language** | [TypeScript 5.9](https://www.typescriptlang.org/) | Type safety and maintainability |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) | Utility-first responsive styling |
| **UI Components** | [Headless UI](https://headlessui.com/) | Accessible, unstyled components |
| **Icons** | [Heroicons](https://heroicons.com/) | Clean, consistent iconography |
| **Real-Time Media** | [LiveKit Client SDK](https://docs.livekit.io/client-sdk-js/) | WebRTC, SFU, data channels |
| **Backend** | [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) | Minimal token generation server |
| **Token Signing** | [LiveKit Server SDK](https://docs.livekit.io/server-sdk-js/) | Secure LiveKit token generation |
| **Validation** | [Zod](https://zod.dev/) | Runtime type validation |
| **Routing** | [React Router DOM v6](https://reactrouter.com/) | Client-side navigation |

---

<div align="center">
  <h2>Contributing</h2>
</div>

Contributions are welcomed! OMEN is designed for developers who want to build something interesting, learn real-time communication, or explore WebRTC infrastructure.

### 🌟 Why Contribute to OMEN?

- **Zero Complexity**: No database migrations, no authentication systems, no enterprise bloat.
- **Real-Time Learning**: Master WebRTC, LiveKit, and data channels with a clean codebase.
- **Layer 2 Ideas**: Help shape the horror experience for Layer 2.
- **Quick Reviews**: Small project, fast feedback on PRs.

### Getting Started

1. **Fork the Repository**: Click the Fork button on GitHub
2. **Clone Your Fork**: `git clone https://github.com/YOUR-USERNAME/OMEN.git`
3. **Create a Branch**: `git checkout -b feature/your-feature-name`
4. **Make Changes**: Follow the project structure and coding style
5. **Test Locally**: Verify your changes work
6. **Open a PR**: Describe your changes and submit

### Current Priorities

- 🔧 **Device Selection**: Camera/microphone picker UI
- 🎨 **Active Speaker Detection**: Dynamic meeting layout
- 📱 **Mobile Responsiveness**: Tablet and phone layouts
- 🧪 **Testing**: Integration tests for chat and reactions
- 🔮 **Layer 2 Concepts**: Ideas for the horror experience

### Resources

| Resource | Purpose |
| :--- | :--- |
| [Issues](https://github.com/TheVicky1/OMEN/issues) | Find tasks to work on |
| [Discussions](https://github.com/TheVicky1/OMEN/discussions) | Share ideas and ask questions |
| [LICENSE](LICENSE) | MIT — free to use and modify |

---

<div align="center">
  <h2>Layer 2: The Horror Experience</h2>
</div>

> ⚠️ **Layer 2 is not yet implemented. This section describes the planned future experience.**

Beneath OMEN's professional surface lies a hidden layer — a supernatural meeting engine that can be activated during calls. Participants who know the right triggers can introduce elements of horror into any meeting.

### Planned Features

- **Cursed Reactions**: Special horror emojis that trigger visual/audio effects
- **Shadow Presence**: Subtle visual distortions that spread across participant tiles
- **Soundboard of the Damned**: Creepy audio clips that play for other participants
- **The Glitch**: Screen corruption effects that can be triggered remotely
- **Participant Anomalies**: Some participants may not be who they claim to be

### The Philosophy

> The meeting was never private.

Layer 2 is designed for:
- Halloween events and horror-themed hangouts
- Immersive role-playing during calls
- Pranks between friends who consent
- *A different kind of team building*

**Layer 1 always takes priority.** The core conferencing platform must be stable, reliable, and professional before any horror features are introduced.

---

<div align="center">
  <h2>Security & Privacy</h2>
</div>

### Current Security Model

- **No User Accounts**: No personal data stored, no tracking
- **Guest Identity**: Display name only, no authentication
- **Server-Side Tokens**: LiveKit credentials never exposed to frontend
- **Rate Limiting**: Configurable protection against abuse
- **No Persistence**: All state is ephemeral, cleared on meeting end

### Important Notes

- Meeting links are **bearer tokens** — anyone with the link can join
- No content moderation for Layer 1 (standard chat only)
- Layer 2 will have its own security considerations when developed

---

<div align="center">
  <h2>License</h2>
</div>

OMEN is open-source software licensed under the [MIT License](LICENSE).

You are free to use, modify, and distribute this software for any purpose, including commercial use. See the LICENSE file for full terms.

---

<div align="center">
  <h2>Acknowledgments</h2>
</div>

- [LiveKit](https://livekit.io/) for excellent WebRTC infrastructure
- [Vite](https://vitejs.dev/) for fast frontend tooling
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [TheVicky1/Pact_OS](https://github.com/TheVicky1/Pact_OS) for README inspiration
- All contributors who help build OMEN

---

<div align="center">

**The meeting was never private.**

[⬆ Back to top](#top)

</div>