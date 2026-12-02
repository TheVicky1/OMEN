import { describe, it, expect } from 'vitest';
import { matchLifecycleIntent, DEFAULT_LIFECYCLE_PHRASES } from './lifecycle.js';

describe('OMEN Agent Lifecycle Phrase Matching', () => {
  it('activates on explicit summon phrases regardless of case or punctuation', () => {
    expect(matchLifecycleIntent('OMEN, summon.')).toBe('activate');
    expect(matchLifecycleIntent('omen summon')).toBe('activate');
    expect(matchLifecycleIntent('Summon OMEN!')).toBe('activate');
    expect(matchLifecycleIntent('OMEN, wake up')).toBe('activate');
    expect(matchLifecycleIntent('OMEN, activate!')).toBe('activate');
  });

  it('deactivates on explicit dismissal phrases', () => {
    expect(matchLifecycleIntent('OMEN, bye bye.')).toBe('deactivate');
    expect(matchLifecycleIntent('omen bye bye')).toBe('deactivate');
    expect(matchLifecycleIntent('OMEN deactivate')).toBe('deactivate');
    expect(matchLifecycleIntent('Dismiss OMEN')).toBe('deactivate');
    expect(matchLifecycleIntent('OMEN sleep')).toBe('deactivate');
  });

  it('never false-triggers on ordinary conversation mentioning OMEN', () => {
    expect(matchLifecycleIntent('I really like OMEN UI')).toBe('none');
    expect(matchLifecycleIntent('Can someone summon the link for OMEN?')).toBe('none');
    expect(matchLifecycleIntent('Did OMEN crash?')).toBe('none');
    expect(matchLifecycleIntent('hello everyone')).toBe('none');
  });

  it('supports custom configurable phrases', () => {
    const custom = {
      activationPhrases: ['arise omen'],
      deactivationPhrases: ['vanish omen'],
    };
    expect(matchLifecycleIntent('Arise OMEN!', custom)).toBe('activate');
    expect(matchLifecycleIntent('Vanish OMEN', custom)).toBe('deactivate');
    expect(matchLifecycleIntent('OMEN summon', custom)).toBe('none');
    expect(DEFAULT_LIFECYCLE_PHRASES.activationPhrases.length).toBeGreaterThan(0);
  });
});

