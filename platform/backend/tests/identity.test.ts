import { describe, it, expect } from 'vitest';
import { generateParticipantIdentity } from '../src/utils/identity';

describe('Participant Identity Generator', () => {
  const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  it('UT-ID-01: generates a valid UUID v4 format', () => {
    const id = generateParticipantIdentity();
    expect(id).toMatch(UUID_V4_REGEX);
  });

  it('UT-ID-02: generates distinct identities across repeated calls', () => {
    const id1 = generateParticipantIdentity();
    const id2 = generateParticipantIdentity();
    const id3 = generateParticipantIdentity();

    expect(id1).not.toBe(id2);
    expect(id2).not.toBe(id3);
    expect(id1).not.toBe(id3);
  });

  it('UT-ID-03: generates 100 distinct UUIDs with zero duplicates', () => {
    const count = 100;
    const ids = new Set<string>();

    for (let i = 0; i < count; i++) {
      const id = generateParticipantIdentity();
      expect(id).toMatch(UUID_V4_REGEX);
      ids.add(id);
    }

    expect(ids.size).toBe(count);
  });
});
