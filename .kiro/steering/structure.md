---
inclusion: always
---

# Project Structure

## Repository Layout

```
OMEN/
├── .kiro/                      # Kiro specs, steering, hooks, and MCP settings
│   ├── hooks/                  # Automated Kiro agent & command hooks
│   ├── settings/               # Workspace MCP configuration
│   ├── specs/                  # Feature requirements, design, and task specs
│   └── steering/               # Always-included product, tech, and structure rules
├── api/                        # Vercel serverless bridge -> platform/backend/src/app.ts
├── omen-light/                 # Daylight landing page + The Descent Engine (/)
│   └── src/
│       ├── components/         # Hero, Features, HowItWorks, Trust, FAQ, Footer
│       └── features/descent/   # Unified scroll/time/inactivity darkness engine
├── omen-landing/               # Dark horror descent portal (/dark)
├── platform/                   # Core video conferencing application (/app & /api)
│   ├── frontend/               # React 19 + LiveKit client, horror soundbar & OMEN AI agent
│   └── backend/                # Express + LiveKit token service + Gemini agent planner
├── scripts/
│   └── build-vercel.mjs        # Unified Vercel multi-app build script -> dist/
├── vercel.json                 # Unified single-project routing (/ , /dark , /app , /api/*)
└── docs/                       # Living progress and architecture documentation
```

## Architectural Boundaries

- **`omen-light/`** owns the initial visitor experience and **The Descent Engine**.
- **`omen-landing/`** is managed independently and serves as the dark-theme takeover destination.
- **`platform/`** contains all live WebRTC meeting rooms, token generation, and Layer 2 in-call horror effects.

