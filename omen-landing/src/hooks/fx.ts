/**
 * Global horror-intensity switches. Set once at the entry gate.
 * `calm` disables every sudden effect (jumpscares, screeches, glitch flashes).
 */
export const fx = { calm: false };

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Sudden / startling effects are allowed only in full mode and without reduced-motion. */
export const jumpscaresAllowed = () => !fx.calm && !reducedMotion();
