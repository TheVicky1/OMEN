// ─────────────────────────────────────────────────────────────
//  OMEN — The Descent Engine  |  Takeover Sequence
//  Phase 1 → Blackout, Phase 2 → Atmospheric message,
//  Phase 3 → Redirect to dark theme (no page reload)
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { DESCENT_CONFIG } from './descent.config';

interface Props {
  onComplete?: () => void;
}

type TakeoverStep = 'blackout' | 'message' | 'redirect';

export function TakeoverSequence({ onComplete }: Props) {
  const [step, setStep] = useState<TakeoverStep>('blackout');
  const [bgOpacity, setBgOpacity] = useState(0);
  const [contentOpacity, setContentOpacity] = useState(0);

  useEffect(() => {
    // Step 1 — Fade to full black (600ms)
    requestAnimationFrame(() => setBgOpacity(1));

    const msgTimer = setTimeout(() => {
      setStep('message');
      requestAnimationFrame(() => setContentOpacity(1));
    }, 800);

    const redirectTimer = setTimeout(() => {
      // Fade out BOTH the text and the crimson/orange radial glow together
      setContentOpacity(0);
      setStep('redirect');
    }, 800 + DESCENT_CONFIG.takeover.messageDuration);

    const finalTimer = setTimeout(() => {
      onComplete?.();
      window.location.href = DESCENT_CONFIG.takeover.darkThemeUrl;
    }, 800 + DESCENT_CONFIG.takeover.messageDuration + 1000);

    return () => {
      clearTimeout(msgTimer);
      clearTimeout(redirectTimer);
      clearTimeout(finalTimer);
    };
  }, []);

  return (
    <div
      aria-live="assertive"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: `rgba(3, 2, 3, ${bgOpacity})`,
        transition: 'background-color 0.9s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'all',
        overflow: 'hidden',
      }}
    >
      {/* Crimson/orange radial aura — fades in and out in sync with the message */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage: [
            'radial-gradient(ellipse 36% 32% at 50% 49%, rgba(175, 18, 26, 0.56) 0%, rgba(120, 12, 20, 0.42) 34%, transparent 72%)',
            'radial-gradient(ellipse 64% 56% at 50% 50%, rgba(88, 9, 16, 0.38) 0%, rgba(42, 4, 9, 0.22) 48%, rgba(3, 2, 3, 0) 82%)',
          ].join(', '),
          opacity: contentOpacity,
          transition: 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      />

      {/* Subtle misty vignette texture */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.14 * contentOpacity,
          transition: 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1)',
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          mixBlendMode: 'overlay',
        }}
      />

      {step === 'message' || step === 'redirect' ? (
        <p
          style={{
            position: 'relative',
            zIndex: 1,
            fontFamily: '"Cinzel", Georgia, serif',
            fontWeight: 700,
            fontSize: 'clamp(1.15rem, 2.7vw, 2.1rem)',
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: 'rgba(248, 244, 244, 0.96)',
            textShadow:
              '0 0 30px rgba(220, 38, 38, 0.58), 0 0 70px rgba(153, 27, 27, 0.38), 0 2px 14px rgba(0, 0, 0, 0.95)',
            opacity: contentOpacity,
            transform: contentOpacity ? 'scale(1)' : 'scale(0.97)',
            transition: 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1), transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)',
            textAlign: 'center',
            padding: '0 2rem',
            maxWidth: '780px',
            lineHeight: 1.65,
          }}
        >
          {DESCENT_CONFIG.takeover.message}
        </p>
      ) : null}
    </div>
  );
}
