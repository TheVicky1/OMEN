---
inclusion: always
---

# Product Overview

**OMEN** is a browser-native, real-time video conferencing platform with a hidden supernatural horror layer (*"The meeting was never private."*).

## Two-Layer Experience

- **Daylight Surface (`omen-light/`)**: Clean, approachable browser video-call landing page with zero friction and zero horror spoilers.
- **The Descent Engine (`omen-light/src/features/descent/`)**: Automatic multi-trigger progression (scroll, active tab time, and user inactivity) that gradually dims the light interface and transitions visitors into the dark horror experience without a manual toggle.
- **Dark Horror Landing (`omen-landing/`)**: Atmospheric horror showcase featuring ambient soundscapes, terminal interactions, and meeting summons.
- **Core Meeting Platform (`platform/`)**: Ephemeral, account-free LiveKit WebRTC conferencing (Layer 1) paired with synchronized horror reactions, a zero-latency Web Audio Soundscape & Horror Sound Bar, and the hybrid `@OMEN` AI Room Director (`localIntentEngine.ts` + Google Gemini fallback) (Layer 2).

## Core Product Principles

1. **No Accounts, No Downloads**: Instant UUID room links and guest display names.
2. **Automatic Immersion**: *"The user doesn't switch off the lights. OMEN switches them off."*
3. **Layer 1 Reliability**: Horror features never block or degrade core audio, video, screen sharing, or chat.

