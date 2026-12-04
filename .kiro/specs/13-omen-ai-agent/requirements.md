# OMEN — Autonomous AI Meeting Agent: Requirements Specification

## 1. Problem Statement
OMEN currently provides an ephemeral LiveKit data-channel chat (`omen-chat`), six synchronized horror emoji reactions (`omen-reaction`), and a 16-sound Horror Sound Bar (`omen-sound`). However, these experiences are manually triggered one button at a time. There is no intelligent, conversational entity inside the meeting room that can understand natural-language intent, coordinate multi-step atmospheric sequences, and control authorized platform capabilities across local and room-wide scopes.

## 2. Goals & Non-Goals

### Goals
- Transform OMEN Chat (`MeetingSidebar.tsx` / `useMeetingChat.ts`) into a summonable, context-aware AI agent experience (**OMEN**) while preserving normal human-to-human meeting chat.
- Implement a 3-state agent lifecycle (**Dormant**, **Active**, **Deactivated -> Dormant**) with configurable activation and deactivation phrases that do not false-trigger on ordinary conversation mentioning "OMEN".
- Build an LLM-powered Intent, Context, and Planning Engine on the backend (`POST /api/agent/plan` or `/api/agent/command`) using environment-configured server-side API keys (never exposed to the browser), with deterministic fallback/validation.
- Build an extensible **Capability Registry** exposing existing platform controllers (Sound Bar via `useHorrorSounds`, Horror Reactions via `useMeetingReactions`, Visual Effects Controller for flicker/flash/dark-atmosphere/glitch/overlays, and Meeting Interaction Controller) via structured schemas, permissions, and risk tiers (`low`, `medium`, `high`).
- Support multi-action orchestration: sequential steps, safe parallel steps, delays (`"in five seconds"`), cancellation, partial-failure handling, duplicate-command protection, and live status feedback in chat (`planning...`, `activating...`, `completed`).
- Enforce server-authoritative validation, authenticated participant identity, room-level authorization, rate limiting, prompt-injection resistance, and explicit confirmation for high-risk actions.
- Use a reliable, authenticated execution channel for privileged / room-wide agent commands (`reliable: true` server-validated or dedicated `omen-agent` reliable topic with server-signed/validated authorization), never relying on lossy `omen-reaction` as a privileged command channel.

### Non-Goals
- Replacing or breaking existing Layer 1 human chat, video/audio tracks, or LiveKit token security.
- Duplicating the Horror Sound Bar manifest (`horrorSoundManifest.ts`) or introducing unlicensed audio assets (`TASK-706` remains separate).
- Introducing a persistent database or external user-auth provider.
- Granting OMEN any access to the user's OS, filesystem, or unrelated browser tabs/apps.
- Heavy animation runtimes (e.g., Three.js / Lottie) that violate bundle budgets.

## 3. User Stories
1. **Summoning:** As a meeting participant, I want to type `"OMEN, summon."` in chat so that OMEN awakens with an active indicator and awaits natural-language instructions.
2. **Natural-Language Control:** As an active user, I want to say `"Make this place creepy"` or `"Flicker the screen three times"` so that OMEN plans and executes real visual and audio effects.
3. **Contextual Follow-Ups:** As a user who just asked `"Play a scary sound"`, I want to say `"Another one"` and have OMEN select a different sound from `HORROR_SOUND_MANIFEST` without asking what I mean.
4. **Multi-Action & Delayed Sequences:** As a user, I want to say `"OMEN, surprise everyone in five seconds"` and see OMEN schedule, execute, and report the coordinated sequence, or cancel it mid-flight if I say `"Stop everything"`.
5. **Scoped & Targeted Actions:** As a user, I want `"Flicker my screen"` to affect only me, `"Flicker everyone's screen"` to broadcast to the room (when permitted), and `"Send a ghost to Rahul"` to validate Rahul against the live room participant list.
6. **Deactivation & Cleanup:** As a user, I want `"OMEN, bye bye"` to cancel pending sequences, stop agent-controlled effects/audio, and return OMEN to dormant mode.

## 4. Functional Requirements

### 4.1 Agent Lifecycle
- **FR-AGT-01 (Dormant by Default):** OMEN starts `dormant` on room join. Ordinary chat messages are sent normally and never interpreted as agent commands while dormant.
- **FR-AGT-02 (Configurable Activation):** Recognizes configurable activation phrases (e.g., `OMEN summon`, `OMEN, come here`, `Summon OMEN`, `OMEN, wake up`, `OMEN, activate`) only when addressed as an explicit summon command, not incidental mentions (`"I like OMEN's UI"`).
- **FR-AGT-03 (Active State):** Displays active OMEN presence in chat, accepts natural-language commands, tracks conversation history + active effects/sounds + room participants, and reports verified execution outcomes.
- **FR-AGT-04 (Deactivation & Cleanup):** Recognizes configurable deactivation phrases (`OMEN bye bye`, `OMEN deactivate`, `OMEN disappear`, `OMEN go away`, `OMEN sleep`, `Dismiss OMEN`). Cancels pending sequences, stops ongoing agent visual effects and agent-started sounds, clears temporary execution state, and returns to `dormant`.

### 4.2 Capability Registry & Controllers
- **FR-AGT-05 (Extensible Capability Registry):** Every tool defines `name`, `description`, `inputSchema` (Zod), `riskLevel` (`low | medium | high`), `scope` (`local | room | targeted`), `permissions`, and `execute()`. Adding a new feature (e.g., Nightmare Mode) only requires registering a new capability descriptor.
- **FR-AGT-06 (Visual Effects Controller):** Controls real GPU-composited visual effects (`flicker`, `flash`, `dark_atmosphere`, `glitch`, `vignette_pulse`, `stop_visual_effects`) with controllable `intensity`, `durationMs`, `count`, cancellation, and strict adherence to `horrorEnabled` / `prefersReducedMotion`.
- **FR-AGT-07 (Sound Controller):** Integrates directly with `HORROR_SOUND_MANIFEST` and `useHorrorSounds` (`list_sounds`, `play_sound`, `play_random_sound`, `stop_sound`, `set_volume`, `avoid_repeat`). Never duplicates the sound catalog.
- **FR-AGT-08 (Emoji & Reaction Controller):** Integrates directly with `ALLOWED_EMOJIS`, `HORROR_REACTION_META`, and `useMeetingReactions` (`send_reaction`, `send_reaction_sequence`, `stop_reactions`), preserving validation, deduplication, and cooldowns.
- **FR-AGT-09 (Targeted & Room-Wide Actions):** Distinguishes `local` vs `room` vs `targeted` scope; validates target participant names/identities against the authenticated LiveKit room participant roster.

### 4.3 Multi-Action Orchestration & Feedback
- **FR-AGT-10 (Execution Manager):** Supports sequential steps, parallel steps, `delayMs`, cancellation via `AbortController`, partial-failure reporting, and idempotency keys to prevent duplicate execution.
- **FR-AGT-11 (Truthful Feedback):** Chat displays live execution stages (`planning`, `executing <step>`, `completed`, `failed`, `cancelled`) and never reports success before the execution handler resolves `ok: true`.

### 4.4 AI Model Integration & Security
- **FR-AGT-12 (Server-Side LLM Planner):** Backend endpoint validates the caller's LiveKit room context/session, sends sanitized intent + capability schemas + bounded context to the configured LLM provider (via server env vars), validates returned tool calls against Zod schemas, and returns a structured execution plan (or concise clarification if ambiguous).
- **FR-AGT-13 (Security & Risk Tiers):**
  - `low`: Local visual effects, ordinary sound preview/play, permitted reactions.
  - `medium`: Room-wide visual effects, room-wide audio, targeted participant interactions.
  - `high`: Destructive/admin operations (e.g., mute/remove/end if ever registered) require explicit user confirmation before execution.
  - Prompt-injection guard: Untrusted chat text from other participants is never elevated to system instructions or privileged tool execution.

## 5. Non-Functional Requirements
- **NFR-AGT-01 (Performance):** Visual effects strictly use `transform`, `opacity`, and `filter` (60fps); zero heavy animation libraries.
- **NFR-AGT-02 (Reliability):** Agent commands use reliable transport (`reliable: true` on `omen-agent` topic + server validation), never lossy `omen-reaction` as the command bus.
- **NFR-AGT-03 (Accessibility):** Respects `prefers-reduced-motion` and `horrorEnabled` user preferences; screen-reader polite announcements for agent status.
- **NFR-AGT-04 (Bundle & Type Safety):** Strict TypeScript (`tsc --noEmit`), Zod validation on all boundaries, zero API keys in frontend bundle.

## 6. Acceptance Criteria (20-Point Matrix)
1. `"OMEN summon"` activates the agent.
2. Ordinary messages mentioning OMEN do not accidentally activate or deactivate it.
3. `"OMEN bye bye"` deactivates the agent.
4. Commands sent while dormant are not executed as agent commands.
5. Screen flickering actually renders on the stage.
6. Flickering respects requested count, duration, and intensity/reduced-motion limits.
7. Requested sounds play from `HORROR_SOUND_MANIFEST` via `useHorrorSounds`.
8. Random sound selection plays a valid manifest sound.
9. `"Another one"` follow-up plays a different sound using conversation context.
10. Stop-sound commands stop active agent/soundbar playback.
11. Emoji reactions execute through `useMeetingReactions`.
12. Multi-action sequences execute coordinated steps.
13. Delayed actions (`"in five seconds"`) wait accurately and can be cancelled before firing.
14. Cancellation (`"Stop everything"` or UI cancel button) aborts pending/ongoing sequences.
15. Room-wide actions enforce room authorization and respect recipient `horrorEnabled` consent.
16. Targeted actions validate the target participant against the live room roster.
17. Failed actions return truthful error messages without false success.
18. Duplicate commands / rapid double-sends do not produce duplicate executions.
19. Existing Layer 1 chat, media controls, and reactions remain unaffected.
20. OMEN deactivation stops or safely cleans up all agent-controlled effects and audio.

