import { useEffect, useRef } from "react";

/**
 * BurningSkullCursor:
 * - Uses the authentic SpookBnB anatomical skull cursor with an animated burning flame crown.
 * - Emits an organic torchlight lantern beam that illuminates the dark page as the user moves.
 * - Ultra-smooth 60-120fps direct GPU translation (translate3d) with zero re-render lag.
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only activate for pointer (desktop mouse) devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const cursorEl = cursorRef.current;
    const lightEl = lightRef.current;
    const darkEl = darkRef.current;
    if (!cursorEl || !lightEl || !darkEl) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;
    let flickerPhase = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      cursorEl.style.opacity = "1";
      lightEl.style.opacity = "1";
    };

    const onPointerLeave = () => {
      cursorEl.style.opacity = "0";
      lightEl.style.opacity = "0";
    };

    const render = () => {
      // Fluid lerp smoothing
      currentX += (targetX - currentX) * 0.28;
      currentY += (targetY - currentY) * 0.28;

      flickerPhase += 0.08;
      const flick = reduceMotion ? 0 : Math.sin(flickerPhase) * 0.035 + Math.sin(flickerPhase * 2.7) * 0.02;
      const flickerScale = 1.0 + flick;
      const flickerOpacity = reduceMotion ? 1 : 0.92 + Math.cos(flickerPhase * 1.6) * 0.08;
      // Lantern radius breathes like a real flame; drives the darkness mask
      const radius = 250 * (1 + flick * 1.4);

      cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      lightEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${flickerScale})`;
      lightEl.style.opacity = `${flickerOpacity}`;
      darkEl.style.setProperty("--lx", `${currentX}px`);
      darkEl.style.setProperty("--ly", `${currentY}px`);
      darkEl.style.setProperty("--lr", `${radius}px`);

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    rafId = requestAnimationFrame(render);

    document.body.classList.add("burning-skull-cursor-active");

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.body.classList.remove("burning-skull-cursor-active");
    };
  }, []);

  return (
    <>
      {/* ── Haunted Darkness: whole page is shadowed; only the lantern reveals it ── */}
      <div
        ref={darkRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[60] select-none hidden [@media(pointer:fine)]:block"
        style={{
          ["--lx" as string]: "50vw",
          ["--ly" as string]: "40vh",
          ["--lr" as string]: "250px",
          background:
            "radial-gradient(circle var(--lr) at var(--lx) var(--ly), rgba(2,2,4,0) 0%, rgba(2,2,4,0.16) 35%, rgba(2,2,4,0.55) 65%, rgba(2,2,4,0.78) 100%)",
        }}
      />
      {/* ── Fiery Ambient Light Emitter (Illuminates Nearby Elements) ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[61] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={lightRef}
          className="absolute -left-[300px] -top-[300px] h-[600px] w-[600px] rounded-full mix-blend-screen opacity-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 90, 30, 0.24) 0%, rgba(220, 35, 25, 0.13) 40%, rgba(140, 10, 15, 0.04) 70%, transparent 80%)",
            willChange: "transform, opacity",
          }}
        />
      </div>

      {/* ── The Burning Skull Cursor ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[999] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={cursorRef}
          className="absolute -left-4 -top-5 opacity-0 transition-opacity duration-200"
          style={{ willChange: "transform" }}
        >
          <div className="relative">
            {/* Animated Burning Flame Crown */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none z-10">
              <svg width="34" height="22" viewBox="0 0 34 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="cursorFlames" x1="17" y1="0" x2="17" y2="22" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fff8b0" />
                    <stop offset="30%" stopColor="#ff7c00" />
                    <stop offset="70%" stopColor="#d3122f" />
                    <stop offset="100%" stopColor="#300005" />
                  </linearGradient>
                </defs>
                <path
                  d="M17 0C17 0 13 6 13 11C13 14 14.8 17 17 18C19.2 17 21 14 21 11C21 6 17 0 17 0Z"
                  fill="url(#cursorFlames)"
                  className="flame-tongue-center"
                />
                <path
                  d="M10 4C10 4 6 9 7 14C7.5 16 9.5 18 11.5 19C12 17.5 12.5 15 12 12C11.5 9.5 10 4 10 4Z"
                  fill="url(#cursorFlames)"
                  className="flame-tongue-left"
                />
                <path
                  d="M24 4C24 4 28 9 27 14C26.5 16 24.5 18 22.5 19C22 17.5 21.5 15 22 12C22.5 9.5 24 4 24 4Z"
                  fill="url(#cursorFlames)"
                  className="flame-tongue-right"
                />
              </svg>
            </div>

            {/* Authentic Anatomical Skull Image */}
            <img
              src="/skull-cursor.png"
              alt=""
              className="h-9 w-9 object-contain drop-shadow-[0_0_12px_rgba(255,60,20,0.85)] filter"
            />
          </div>
        </div>
      </div>
    </>
  );
}
