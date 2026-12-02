export type AgentState = 'dormant' | 'active' | 'deactivating';

export interface LifecyclePhrasesConfig {
  activationPhrases: readonly string[];
  deactivationPhrases: readonly string[];
}

export const DEFAULT_LIFECYCLE_PHRASES: LifecyclePhrasesConfig = {
  activationPhrases: [
    'omen summon',
    'omen, summon',
    'summon omen',
    'omen come here',
    'omen, come here',
    'omen wake up',
    'omen, wake up',
    'omen activate',
    'omen, activate',
  ],
  deactivationPhrases: [
    'omen bye bye',
    'omen, bye bye',
    'omen bye',
    'omen, bye',
    'bye bye omen',
    'omen deactivate',
    'omen, deactivate',
    'omen disappear',
    'omen, disappear',
    'omen go away',
    'omen, go away',
    'omen sleep',
    'omen, sleep',
    'dismiss omen',
  ],
};

export type LifecycleMatchKind = 'activate' | 'deactivate' | 'none';

/**
 * Normalizes a chat message for lifecycle phrase matching:
 * trims whitespace, collapses internal spaces, strips trailing punctuation, lowercases.
 */
function normalizePhrase(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[.!?~]+$/g, '')
    .trim();
}

/**
 * Determines whether an input message is an explicit activation or deactivation command.
 * Ordinary conversation mentioning "OMEN" (e.g. "I like OMEN" or "Did you see OMEN?")
 * intentionally returns 'none' so it never false-triggers.
 */
export function matchLifecycleIntent(
  input: string,
  config: LifecyclePhrasesConfig = DEFAULT_LIFECYCLE_PHRASES
): LifecycleMatchKind {
  const normalized = normalizePhrase(input);
  if (!normalized) return 'none';

  const matchesAny = (phrases: readonly string[]) =>
    phrases.some((phrase) => {
      const target = normalizePhrase(phrase);
      return normalized === target;
    });

  if (matchesAny(config.deactivationPhrases)) {
    return 'deactivate';
  }
  if (matchesAny(config.activationPhrases)) {
    return 'activate';
  }

  return 'none';
}

/**
 * Determines if an active-state message is directed to OMEN or is a direct instruction
 * while OMEN is active. When OMEN is active, all non-empty messages in the OMEN channel
 * are evaluated as instructions unless explicitly marked as human-only.
 */
export function isExplicitOmenMention(input: string): boolean {
  const normalized = normalizePhrase(input);
  return /^omen[\s,:]/i.test(normalized) || normalized === 'omen';
}

