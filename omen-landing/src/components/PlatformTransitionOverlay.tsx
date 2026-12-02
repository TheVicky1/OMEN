import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface PlatformTransitionOverlayProps {
  active: boolean;
  targetUrl: string;
}

type TransitionPhase = "blackout" | "message" | "fadeout";

const MESSAGE_DURATION_MS = 2600;

export function PlatformTransitionOverlay({
  active,
  targetUrl,
}: PlatformTransitionOverlayProps) {
  const [phase, setPhase] = useState<TransitionPhase>("blackout");
  const [bgOpacity, setBgOpacity] = useState(0);
  const [contentOpacity, setContentOpacity] = useState(0);

  useEffect(() => {
    if (!active) return;

    const raf1 = requestAnimationFrame(() => setBgOpacity(1));

    const msgTimer = window.setTimeout(() => {
      setPhase("message");
      requestAnimationFrame(() => setContentOpacity(1));
    }, 650);

    const fadeOutTimer = window.setTimeout(() => {
      // Fade out BOTH text and crimson radial aura together into pitch-black
      setContentOpacity(0);
      setPhase("fadeout");
    }, 650 + MESSAGE_DURATION_MS);

    const navTimer = window.setTimeout(() => {
      window.location.assign(targetUrl);
    }, 650 + MESSAGE_DURATION_MS + 950);

    return () => {
      cancelAnimationFrame(raf1);
      window.clearTimeout(msgTimer);
      window.clearTimeout(fadeOutTimer);
      window.clearTimeout(navTimer);
    };
  }, [active, targetUrl]);

  if (!active || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      aria-live="assertive"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 99999,
        backgroundColor: `rgba(3, 2, 3, ${bgOpacity})`,
        transition: "background-color 0.75s cubic-bezier(0.4, 0, 0.2, 1)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "all",
        overflow: "hidden",
      }}
    >
      {/* Crimson radial aura — fades in and out in lockstep with the message */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage: [
            "radial-gradient(ellipse 38% 34% at 50% 49%, rgba(175, 18, 26, 0.56) 0%, rgba(120, 12, 20, 0.42) 34%, transparent 72%)",
            "radial-gradient(ellipse 66% 58% at 50% 50%, rgba(88, 9, 16, 0.38) 0%, rgba(42, 4, 9, 0.22) 48%, rgba(3, 2, 3, 0) 82%)",
          ].join(", "),
          opacity: contentOpacity,
          transition: "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      />

      {/* Subtle atmospheric grain */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: 0.14 * contentOpacity,
          transition: "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1)",
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          mixBlendMode: "overlay",
        }}
      />

      {phase === "message" || phase === "fadeout" ? (
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: "0 2rem",
            maxWidth: "820px",
            opacity: contentOpacity,
            transform: contentOpacity ? "scale(1)" : "scale(0.97)",
            transition:
              "opacity 0.9s cubic-bezier(0.4, 0, 0.2, 1), transform 1.4s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <span
            style={{
              fontFamily: '"IBM Plex Mono", ui-monospace, monospace',
              fontSize: "0.72rem",
              letterSpacing: "0.34em",
              textTransform: "uppercase",
              color: "rgba(220, 38, 38, 0.85)",
              marginBottom: "1.1rem",
              textShadow: "0 0 18px rgba(220, 38, 38, 0.45)",
            }}
          >
            THRESHOLD BREACHED
          </span>

          <p
            style={{
              fontFamily: '"Cinzel", Georgia, serif',
              fontWeight: 700,
              fontSize: "clamp(1.2rem, 2.8vw, 2.2rem)",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "rgba(248, 244, 244, 0.96)",
              textShadow:
                "0 0 30px rgba(220, 38, 38, 0.58), 0 0 70px rgba(153, 27, 27, 0.38), 0 2px 14px rgba(0, 0, 0, 0.95)",
              lineHeight: 1.65,
              margin: 0,
            }}
          >
            YOU ARE ONE STEP AWAY
            <br />
            FROM MEETING OMEN.
          </p>
        </div>
      ) : null}
    </div>,
    document.body
  );
}

