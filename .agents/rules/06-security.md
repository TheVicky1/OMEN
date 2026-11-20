# Rule 6: Security

## Secrets & Credential Management
- **Never hardcode secrets:** `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and sensitive environment variables must be loaded via `.env` files.
- `.env` and `.env.local` must remain strictly ignored in `.gitignore`.
- LiveKit API secrets must never be exposed or bundled in client-side code (`VITE_` prefix must only be used for public keys or WebSocket URLs).

## API & Input Security
- **Zod Schema Validation:** Validate all room names, identity strings, and chat messages. Reject malformed payloads or excessively long payloads.
- **Safe Shell Execution:** Avoid dynamic command interpolation; sanitize inputs before passing to any CLI tools or subprocesses.
- **Rate Limiting:** Protect token creation endpoints from abuse or enumeration attacks.

## Media Privacy & Permissions
- Explicitly prompt users for camera and microphone permissions with clear rationale.
- Cleanly stop and revoke hardware access as soon as the user turns off a device or leaves the meeting.

