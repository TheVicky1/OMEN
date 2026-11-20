import { useEffect, useRef } from "react";

/**
 * CinematicLanternCursor:
 * - Ultra-responsive 1:1 hardware-speed tracking (0ms input lag, zero drag).
 * - Sleek, razor-sharp occult crimson reticle cursor replacing the clunky lagging skull.
 * - Powerful, high-lumen lantern beam that vividly illuminates dark sections and text.
 * - Interactive elements retain crisp native pointer feedback for effortless clicking.
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only activate for fine pointer (desktop mouse) devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const cursorEl = cursorRef.current;
    const lightEl = lightRef.current;
    if (!cursorEl || !lightEl) return;

    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let rafId = 0;
    let isVisible = false;

    const updatePosition = () => {
      cursorEl.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      lightEl.style.setProperty("--lx", `${posX}px`);
      lightEl.style.setProperty("--ly", `${posY}px`);
      rafId = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      posX = e.clientX;
      posY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        cursorEl.style.opacity = "1";
        lightEl.style.opacity = "1";
      }

      if (!rafId) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    const onPointerLeave = () => {
      isVisible = false;
      cursorEl.style.opacity = "0";
      lightEl.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    document.body.classList.add("cinematic-lantern-active");

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.body.classList.remove("cinematic-lantern-active");
    };
  }, []);

  return (
    <>
      {/* ── High-Lumen Torchlight Lantern Beam (Vividly Illuminates Text & Scene) ── */}
      <div
        ref={lightRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[58] overflow-hidden select-none opacity-0 transition-opacity duration-300 hidden [@media(pointer:fine)]:block"
        style={{
          ["--lx" as string]: "50vw",
          ["--ly" as string]: "40vh",
          background:
            "radial-gradient(circle 440px at var(--lx) var(--ly), rgba(255, 245, 225, 0.42) 0%, rgba(255, 140, 50, 0.28) 35%, rgba(181, 43, 60, 0.12) 65%, transparent 100%)",
          mixBlendMode: "screen",
          willChange: "background",
        }}
      />

      {/* ── Secondary Subtle Cold Ambient Vignette Behind the Light ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[57] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(2, 2, 4, 0.45) 100%)",
        }}
      />

      {/* ── Sleek, Razor-Sharp Occult Reticle Cursor (Instant 0ms Tracking) ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[999] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={cursorRef}
          className="absolute -left-2.5 -top-2.5 opacity-0 transition-opacity duration-150"
          style={{ willChange: "transform" }}
        >
          <div className="relative flex h-5 w-5 items-center justify-center">
            {/* Center crimson core dot */}
            <span className="h-2 w-2 rounded-full bg-[#ff2444] shadow-[0_0_10px_#ff2444]" />

            {/* Subtle outer focal ring */}
            <span className="absolute h-5 w-5 rounded-full border border-[#ff2444]/60 animate-ping opacity-30" />

            {/* Micro ember accent */}
            <span className="absolute -top-1 right-0 h-1 w-1 rounded-full bg-[#ff9a3c] shadow-[0_0_6px_#ff9a3c]" />
          </div>
        </div>
      </div>
    </>
  );
}
