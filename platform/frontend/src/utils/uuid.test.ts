import { describe, it, expect } from 'vitest';
import { isValidUUID, extractMeetingId, generateMeetingCode, isValidMeetingId } from './uuid.js';

describe('UUID v4 Validation and Extraction Utilities', () => {
  const validUUID = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
  const uppercaseUUID = 'F47AC10B-58CC-4372-A567-0E02B2C3D479';

  describe('isValidUUID', () => {
    it('UT-UUID-01: validates standard UUID v4 strings', () => {
      expect(isValidUUID(validUUID)).toBe(true);
      expect(isValidUUID(uppercaseUUID)).toBe(true);
      expect(isValidUUID('  ' + validUUID + '  ')).toBe(true);
    });

    it('UT-UUID-02: rejects non-UUID strings and malicious input', () => {
      expect(isValidUUID('')).toBe(false);
      expect(isValidUUID('test-room')).toBe(false);
      expect(isValidUUID('12345')).toBe(false);
      expect(isValidUUID('../../../etc/passwd')).toBe(false);
      expect(isValidUUID('f47ac10b-58cc-1372-a567-0e02b2c3d479')).toBe(false); // UUID v1 (not v4)
      expect(isValidUUID('f47ac10b-58cc-4372-c567-0e02b2c3d479')).toBe(false); // Invalid variant
    });
  });

  describe('extractMeetingId', () => {
    it('UT-UUID-03: extracts UUID from raw string and paths', () => {
      expect(extractMeetingId(validUUID)).toBe(validUUID.toLowerCase());
      expect(extractMeetingId('/room/' + validUUID)).toBe(validUUID.toLowerCase());
      expect(extractMeetingId('/' + validUUID)).toBe(validUUID.toLowerCase());
      expect(extractMeetingId('room/' + validUUID)).toBe(validUUID.toLowerCase());
    });

    it('UT-UUID-04: extracts UUID from full URLs', () => {
      expect(extractMeetingId(`https://omen.video/room/${validUUID}`)).toBe(validUUID.toLowerCase());
      expect(extractMeetingId(`http://localhost:5173/room/${validUUID}?ref=invite`)).toBe(validUUID.toLowerCase());
      expect(extractMeetingId(`https://omen.video/${validUUID}`)).toBe(validUUID.toLowerCase());
    });

    it('UT-UUID-05: returns null for invalid input or malformed URLs', () => {
      expect(extractMeetingId('')).toBeNull();
      expect(extractMeetingId('not-a-uuid')).toBeNull();
      expect(extractMeetingId('https://omen.video/room/invalid-code')).toBeNull();
    });

    it('UT-CODE-01: generates and extracts 2-2 4-letter meeting codes', () => {
      const code = generateMeetingCode();
      expect(code).toMatch(/^[a-z]{2}-[a-z]{2}$/);
      expect(isValidMeetingId(code)).toBe(true);
      expect(extractMeetingId(code)).toBe(code);
      expect(extractMeetingId(`http://localhost:5173/room/${code}`)).toBe(code);
      expect(extractMeetingId('om-en')).toBe('om-en');
    });
  });
});

