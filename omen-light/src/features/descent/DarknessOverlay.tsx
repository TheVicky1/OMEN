// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Cinematic Darkness Overlay
//  Multi-layered, GPU-friendly atmospheric transition:
//   1. Closing obsidian iris that contracts smoothly inward
//   2. Gradual saturation drain (warm light turns cold & eerie)
//   3. Drifting organic shadow wisps + subtle film grain
//   4. Deep crimson-obsidian undertone near takeover
// ─────────────────────────────────────────────────────────────
import { useContext } from 'react';
import { DescentContext } from './DescentProvider';

export function DarknessOverlay() {
  const { darknessIntensity, descentPhase, isIdleDisturbed } = useContext(DescentContext);

  if (descentPhase === 'dormant' && darknessIntensity < 0.01 && !isIdleDisturbed) {
    return null;
  }

  const a = darknessIntensity;
  const effectiveA = Math.max(a, isIdleDisturbed ? 0.14 : 0);

  // 1. Closing iris: clear center shrinks from 78% -> 12% as intensity rises
  const clearRadius = Math.max(12, 78 - effectiveA * 66).toFixed(1);
  const midRadius   = Math.max(38, 98 - effectiveA * 52).toFixed(1);

  const edgeAlpha   = Math.min(effectiveA * 0.96, 0.98).toFixed(3);
  const midAlpha    = Math.min(effectiveA * 0.58, 0.85).toFixed(3);
  const centerAlpha = Math.min(Math.max(0, (effectiveA - 0.55) * 0.9), 0.55).toFixed(3);

  // Subtle crimson-obsidian undertone at high intensity (> 0.65)
  const crimsonAlpha = Math.min(Math.max(0, (effectiveA - 0.65) * 0.45), 0.18).toFixed(3);

  // 2. Desaturate the bright light theme underneath so warmth drains away
  const saturatePct = Math.round(100 - effectiveA * 58); // 100% -> 42%
  const contrastPct = Math.round(100 + effectiveA * 10); // 100% -> 110%

  const irisGradient = [
    // Primary closing iris (deep obsidian #05060A, not flat muddy black)
    `radial-gradient(ellipse 95% 88% at 50% 46%, rgba(5,6,10,${centerAlpha}) 0%, rgba(6,8,13,${centerAlpha}) ${clearRadius}%, rgba(5,6,11,${midAlpha}) ${midRadius}%, rgba(3,4,8,${edgeAlpha}) 100%)`,
    // Asymmetric corner depth for organic framing
    `radial-gradient(ellipse 65% 55% at 0% 0%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 72%)`,
    `radial-gradient(ellipse 65% 55% at 100% 0%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 72%)`,
    `radial-gradient(ellipse 70% 60% at 0% 100%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 75%)`,
    `radial-gradient(ellipse 70% 60% at 100% 100%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 75%)`,
    // Barely-perceptible crimson-obsidian rim near imminent takeover
    `radial-gradient(ellipse 80% 50% at 50% 100%, rgba(42,6,10,${crimsonAlpha}) 0%, transparent 70%)`,
  ].join(', ');

  return (
    <div
      aria-hidden="true"
      className={isIdleDisturbed ? 'descent-idle-disturbance' : undefined}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9000,
        pointerEvents: 'none',
        backgroundImage: irisGradient,
        backdropFilter: effectiveA > 0.25 ? `saturate(${saturatePct}%) contrast(${contrastPct}%)` : undefined,
        WebkitBackdropFilter: effectiveA > 0.25 ? `saturate(${saturatePct}%) contrast(${contrastPct}%)` : undefined,
        transition: 'opacity 0.6s ease',
        opacity: effectiveA > 0.01 ? 1 : 0,
        willChange: 'opacity',
      }}
    >
      {/* ── Drifting organic shadow wisps (subtle breathing atmosphere) ── */}
      <div
        className="descent-shadow-drift"
        style={{
          position: 'absolute',
          inset: '-12%',
          pointerEvents: 'none',
          opacity: Math.min(effectiveA * 0.75, 0.7),
          backgroundImage: [
            'radial-gradient(ellipse 48% 36% at 18% 22%, rgba(4,5,9,0.75) 0%, transparent 70%)',
            'radial-gradient(ellipse 44% 40% at 84% 76%, rgba(4,5,9,0.75) 0%, transparent 70%)',
            'radial-gradient(ellipse 55% 30% at 75% 15%, rgba(8,10,16,0.55) 0%, transparent 65%)',
          ].join(', '),
        }}
      />

      {/* ── Ultra-fine cinema grain that surfaces in the shadows ── */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: Math.min(effectiveA * 0.14, 0.12),
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          mixBlendMode: 'overlay',
        }}
      />
    </div>
  );
}
