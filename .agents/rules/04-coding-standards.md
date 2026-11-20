# Rule 4: Coding Standards

## TypeScript Standards
- **Strict Mode:** Always adhere to strict TypeScript (`strict: true`, `noImplicitAny: true`).
- **No `any`:** Avoid `any` types; prefer strict interfaces, union types, or `unknown` with type guards.
- **Zod Validation:** All external data (API request bodies, query params, WebSocket messages) must be validated using Zod schemas at application boundaries.

## Component & Directory Structure
- Follow standard React conventions:
  - PascalCase for React component files (`VideoGrid.tsx`, `ControlBar.tsx`).
  - camelCase for utility files, hooks, and helpers (`useMediaDevice.ts`, `tokenService.ts`).
  - Colocate component-specific tests or place them in `__tests__/`.
- Keep components focused and single-purpose. Break monoliths into composable units.

## Code Quality & Maintainability
- **Zero Premature Abstractions:** Do not create abstract generic factories or overly speculative wrappers when standard idiomatic code suffices.
- **Fail Fast & Explicit Error Handling:** Handle promise rejections, network drops, and device permission denials explicitly. Provide graceful UI fallbacks.
- **Resource Cleanup:** Always release media streams (`MediaStreamTrack.stop()`), unsubscribe from room events, and clear timers in `useEffect` cleanup return functions.
- **Logging:** Use clean, structured logging prefixes (e.g. `[OMEN:Media]`, `[OMEN:Token]`). Never log sensitive keys or user credentials.

