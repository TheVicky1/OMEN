const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Validates whether a given string is a valid UUID v4 format.
 */
export function isValidUUID(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  return UUID_V4_REGEX.test(id.trim());
}

/**
 * Extracts a meeting UUID from user input, which may be:
 * - A raw UUID (e.g. "f47ac10b-58cc-4372-a567-0e02b2c3d479")
 * - A path (e.g. "/room/f47ac10b-58cc-4372-a567-0e02b2c3d479" or "/f47ac10b-...")
 * - A full URL (e.g. "https://omen.video/room/f47ac10b-58cc-4372-a567-0e02b2c3d479")
 */
export function extractMeetingId(input: string): string | null {
  if (!input || typeof input !== 'string') return null;

  const trimmed = input.trim();

  // 1. Direct UUID match
  if (isValidUUID(trimmed)) {
    return trimmed.toLowerCase();
  }

  // 2. Try parsing as URL or path
  try {
    const urlObj = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed, 'https://omen.local');

    const pathSegments = urlObj.pathname.split('/').filter(Boolean);

    // Look for segment matching UUID
    for (const segment of pathSegments) {
      if (isValidUUID(segment)) {
        return segment.toLowerCase();
      }
    }
  } catch {
    // Malformed URL string
  }

  return null;
}

