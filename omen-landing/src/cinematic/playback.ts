export type IntroState = 'awaiting-entry' | 'loading' | 'playing' | 'revealing' | 'completed' | 'skipped' | 'failed';
export type IntroEvent = 'enter' | 'ready' | 'ended' | 'revealed' | 'skip' | 'error';
export function transition(state: IntroState, event: IntroEvent): IntroState {
  if (['completed', 'skipped', 'failed'].includes(state)) return state;
  if (event === 'skip') return 'skipped';
  if (event === 'error') return 'failed';
  if (state === 'awaiting-entry' && event === 'enter') return 'loading';
  if (state === 'loading' && event === 'ready') return 'playing';
  if (state === 'playing' && event === 'ended') return 'revealing';
  if (state === 'revealing' && event === 'revealed') return 'completed';
  return state;
}
export const FRAME_MS = 350;
export const DURATION_MS = 4200;
export function frameAt(time: number): number { return Math.min(11, Math.max(0, Math.floor(time / FRAME_MS))); }
export function remembered(): boolean {
  try { return sessionStorage.getItem('omen_intro_played') === 'true'; } catch { return false; }
}
export function remember() { try { sessionStorage.setItem('omen_intro_played', 'true'); } catch { /* Storage is optional. */ } }
