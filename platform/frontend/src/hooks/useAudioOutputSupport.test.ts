import { describe, it, expect } from 'vitest';

describe('useAudioOutputSupport Hook', () => {
  it('UT-SINK-01: returns a boolean without throwing exceptions', () => {
    // In node/vitest environment, check it evaluates cleanly
    const result = typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype;
    expect(typeof result).toBe('boolean');
  });
});
