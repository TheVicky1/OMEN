// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  TypeScript Types
// ─────────────────────────────────────────────────────────────

export type DescentPhase =
  | 'dormant'       // 0–20% scroll — completely normal
  | 'awakening'     // subtle edges appear
  | 'descending'    // progressive expansion
  | 'imminent'      // strong vignette, near takeover
  | 'takeover'      // final cinematic sequence running
  | 'complete';     // dark theme active

export interface DescentState {
  /** Raw scroll fraction 0–1 */
  scrollProgress: number;
  /** Active-tab-time fraction 0–1 */
  activeTimeProgress: number;
  /** Inactivity contribution 0–1 */
  inactivityProgress: number;
  /** Whether idle visual disturbance (subtle flicker/shadow) is active */
  isIdleDisturbed: boolean;
  /** Final combined darkness intensity 0–1 (never decreases) */
  darknessIntensity: number;
  /** Current named phase */
  descentPhase: DescentPhase;
  /** Whether the full takeover has been initiated */
  takeoverTriggered: boolean;
}

export interface DescentContextValue extends DescentState {
  /** Force-trigger the takeover (for testing or theme button) */
  triggerTakeover: () => void;
}

