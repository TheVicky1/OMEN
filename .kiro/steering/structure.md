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
├── omen-light/                 # Daylight landing page + The Descent Engine
│   └── src/
│       ├── components/         # Hero, Features, HowItWorks, Trust, FAQ, Footer
│       └── features/descent/   # Unified scroll/time/inactivity darkness engine
├── omen-landing/               # Dark horror landing experience (protected boundary)
├── platform/                   # Core video conferencing application
│   ├── frontend/               # React 19 + LiveKit meeting client & horror soundbar
│   └── backend/                # Express + LiveKit token service
└── docs/                       # Living progress and architecture documentation
```

## Architectural Boundaries

- **`omen-light/`** owns the initial visitor experience and **The Descent Engine**.
- **`omen-landing/`** is managed independently and serves as the dark-theme takeover destination.
- **`platform/`** contains all live WebRTC meeting rooms, token generation, and Layer 2 in-call horror effects.

