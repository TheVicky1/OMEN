# OMEN — Local Development Guide

## Prerequisites
- Node.js `v20+` or `v24+` (Installed: Node.js `v24.15.0`)
- Git

## Directory Layout
```
OMEN/
├── .agents/          # Antigravity agent intelligence, rules, skills, hooks
├── docs/             # Specifications, architecture, ADRs, progress
├── omen-landing/     # Marketing landing page (PROTECTED - External team)
├── platform/         # Core video conferencing application (Our focus)
├── AGENTS.md         # Master workspace agent guidelines
├── README.md         # Project README
└── .gitignore        # Git ignore definitions
```

## Environment Variables
Create `.env` inside `platform/` (never commit this file):

```env
# LiveKit Cloud Credentials
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Server / Client Ports
PORT=3001
VITE_API_URL=http://localhost:3001
```

## Starting Local Development (Platform)
*(When implemented in Milestone 1)*
```bash
cd platform
npm install
npm run dev
```

## Running Dev Servers Safely in Antigravity
- Dev servers run as background processes or persistent daemons.
- Never run long-running dev servers as synchronous blocking commands.
- Verify server availability by checking listening port or health endpoint.

