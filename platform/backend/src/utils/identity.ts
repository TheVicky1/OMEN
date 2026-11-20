import { randomUUID } from 'node:crypto';

/**
 * Generates a cryptographically secure UUID v4 participant identity.
 * This ensures that client participants cannot spoof or inject custom identifiers.
 */
export function generateParticipantIdentity(): string {
  return randomUUID();
}
