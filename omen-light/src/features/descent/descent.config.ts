// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Central Configuration
//  All thresholds and durations are configurable here.
// ─────────────────────────────────────────────────────────────

export const DESCENT_CONFIG = {
  // ── Scroll thresholds (0–1 fraction of page scrolled) ──
  scroll: {
    noEffect:         0.20,  // 0–20%  : no darkness
    subtleStart:      0.45,  // 20–45% : subtle edge darkness
    progressiveStart: 0.70,  // 45–70% : expands inward
    strongStart:      0.88,  // 70–88% : strong vignette (still readable)
    prepareStart:     0.97,  // 88–97% : deep atmospheric darkening
    takeoverAt:       1.00,  // 100%   : initiate takeover at the very end
  },

  // ── Active-time trigger (milliseconds) ──
  time: {
    totalDuration: 20_000,     // 20 seconds of active tab time
    warmupDuration: 2_000,     // first 2s: no contribution
  },

  // ── Inactivity trigger (milliseconds) ──
  inactivity: {
    subtleAt:      4_000,    // 4s idle → subtle visual disturbance
    accelerateAt:  6_000,    // 6s idle → accelerate darkness
    fullAt:        8_000,    // 8s idle → full inactivity boost
    maxContrib:    0.55,     // inactivity can contribute up to 0.55
  },

  // ── Takeover sequence ──
  takeover: {
    message: "You weren't supposed to stay in the light.",
    messageDuration: 2800,  // ms the message stays visible
    totalDuration:   4000,  // ms for the full cinematic transition
    // URL of the dark theme app (omen-landing)
    darkThemeUrl: import.meta.env.VITE_DARK_LANDING_URL || "http://localhost:5174",
  },

  // ── Combining weights (must sum conceptually, not strictly) ──
  weights: {
    scroll:     0.60,
    time:       0.25,
    inactivity: 0.15,
  },
} as const;

