const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHORT_CODE_REGEX = /^(?:[a-z]{2}-[a-z]{2}|[a-z0-9]{3}-[a-z0-9]{3}-[a-z0-9]{3})$/i;
const CODE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz';

/**
 * Generates a short 4-letter meeting code in 2-2 format (xx-xx, like "om-en").
 */
export function generateMeetingCode(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < 4; i++) {
    raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `${raw.slice(0, 2)}-${raw.slice(2, 4)}`;
}

/**
 * Validates whether a given string is a valid UUID v4 format.
 */
export function isValidUUID(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  return UUID_V4_REGEX.test(id.trim());
}

/**
 * Validates whether a given string is a valid short meeting code (xxx-xxx-xxx) or UUID v4.
 */
export function isValidMeetingId(id: string): boolean {
  if (!id || typeof id !== 'string') return false;
  const trimmed = id.trim();
  return SHORT_CODE_REGEX.test(trimmed) || UUID_V4_REGEX.test(trimmed);
}

/**
 * Extracts a meeting code (xxx-xxx-xxx) or UUID from user input, which may be:
 * - A short code (e.g. "k9m-4px-2qw") or raw UUID
 * - A path (e.g. "/room/k9m-4px-2qw")
 * - A full URL (e.g. "https://omen.video/room/k9m-4px-2qw")
 */
export function extractMeetingId(input: string): string | null {
  if (!input || typeof input !== 'string') return null;

  const trimmed = input.trim();

  // 1. Direct code or UUID match
  if (isValidMeetingId(trimmed)) {
    return trimmed.toLowerCase();
  }

  // 2. Try parsing as URL or path
  try {
    const urlObj = trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? new URL(trimmed)
      : new URL(trimmed, 'https://omen.local');

    const pathSegments = urlObj.pathname.split('/').filter(Boolean);

    for (const segment of pathSegments) {
      if (isValidMeetingId(segment)) {
        return segment.toLowerCase();
      }
    }
  } catch {
    // Malformed URL string
  }

  return null;
}
