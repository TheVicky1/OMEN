# OMEN Platform

This directory (`platform/`) is the dedicated workspace for the OMEN video conferencing platform, containing the core web client, token service, and test suites.

## Directory Structure (Planned for Milestone 1)
```
platform/
├── client/              # React 18/19 + Vite + Tailwind CSS + LiveKit Client SDK
│   ├── src/
│   │   ├── components/  # VideoGrid, ParticipantTile, ControlBar, ChatDrawer
│   │   ├── hooks/       # useRoom, useMediaDevices, useChat
│   │   ├── services/    # api.ts (token fetcher)
│   │   └── types/       # TypeScript domain models
│   └── index.html
├── server/              # Node.js + Express + LiveKit Server SDK + Zod
│   ├── src/
│   │   ├── token.ts     # Token generation endpoint
│   │   └── schemas.ts   # Zod request validation
│   └── package.json
├── tests/               # Playwright E2E and shared integration test setups
└── package.json         # Platform workspace runner / scripts
```

## Security & Isolation
- Completely decoupled from `omen-landing/`.
- All LiveKit credentials must be defined in `platform/.env`.

