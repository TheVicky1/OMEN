import { useEffect, useRef } from "react";

/**
 * BurningSkullCursor:
 * - Menacing burning skull cursor with dancing flame crown and glowing red demonic eye sockets.
 * - Casts an organic torchlight lantern beam over the page content.
 * - 100% stable: uses direct ref-based GPU transforms with zero React state thrashing.
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only activate for pointer (desktop mouse) devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const cursorEl = cursorRef.current;
    const lightEl = lightRef.current;
    if (!cursorEl || !lightEl) return;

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
      const flickerScale = 1.0 + Math.sin(flickerPhase) * 0.03;

      cursorEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      lightEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${flickerScale})`;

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
      {/* ── Fiery Ambient Light Emitter (Illuminates Nearby Elements) ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[42] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={lightRef}
          className="absolute -left-[300px] -top-[300px] h-[600px] w-[600px] rounded-full mix-blend-screen opacity-0 transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 90, 30, 0.22) 0%, rgba(220, 35, 25, 0.12) 40%, rgba(140, 10, 15, 0.04) 70%, transparent 80%)",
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
          className="absolute -left-5 -top-6 opacity-0 transition-opacity duration-200"
          style={{ willChange: "transform" }}
        >
          {/* SVG Burning Skull */}
          <div className="relative">
            <svg
              width="44"
              height="50"
              viewBox="0 0 48 54"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_0_12px_rgba(255,50,20,0.85)] filter"
            >
              <defs>
                <linearGradient id="skullFireGrad" x1="24" y1="0" x2="24" y2="34" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff5a0" />
                  <stop offset="25%" stopColor="#ff8500" />
                  <stop offset="65%" stopColor="#d3122f" />
                  <stop offset="100%" stopColor="#4a0008" />
                </linearGradient>

                <linearGradient id="skullBoneGrad" x1="14" y1="16" x2="34" y2="48" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f3eee3" />
                  <stop offset="50%" stopColor="#c5bea8" />
                  <stop offset="100%" stopColor="#5a5243" />
                </linearGradient>

                <radialGradient id="eyeDemonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#ff002b" />
                  <stop offset="100%" stopColor="#450007" />
                </radialGradient>
              </defs>

              {/* ── Dancing Flames atop the Skull ── */}
              <g className="flame-group">
                <path
                  d="M24 0C24 0 20 8 20 14C20 17.5 21.8 20.5 24 22C26.2 20.5 28 17.5 28 14C28 8 24 0 24 0Z"
                  fill="url(#skullFireGrad)"
                  className="flame-tongue-center"
                />
                <path
                  d="M17 5C17 5 12 11 13 17C13.5 19.5 15.5 22 18 23C19 21 19.5 18 19 15C18.5 12 17 5 17 5Z"
                  fill="url(#skullFireGrad)"
                  className="flame-tongue-left"
                />
                <path
                  d="M31 5C31 5 36 11 35 17C34.5 19.5 32.5 22 30 23C29 21 28.5 18 29 15C29.5 12 31 5 31 5Z"
                  fill="url(#skullFireGrad)"
                  className="flame-tongue-right"
                />
              </g>

              {/* ── Anatomical Skull Cranium ── */}
              <path
                d="M13 24C13 17.37 17.92 12 24 12C30.08 12 35 17.37 35 24C35 28.5 33.5 31.5 31.5 33.5C31 34 30.8 35.5 31 37C31.2 38.5 30 40 28.5 40H19.5C18 40 16.8 38.5 17 37C17.2 35.5 17 34 16.5 33.5C14.5 31.5 13 28.5 13 24Z"
                fill="url(#skullBoneGrad)"
                stroke="#181410"
                strokeWidth="1.2"
              />

              {/* Demonic Glowing Red Eye Sockets */}
              <ellipse cx="19.5" cy="25" rx="3.5" ry="4.5" fill="#120204" />
              <ellipse cx="28.5" cy="25" rx="3.5" ry="4.5" fill="#120204" />
              <circle cx="19.5" cy="25.2" r="2.2" fill="url(#eyeDemonGlow)" />
              <circle cx="28.5" cy="25.2" r="2.2" fill="url(#eyeDemonGlow)" />

              {/* Nasal Cavity */}
              <path d="M24 28.5L22.5 32H25.5L24 28.5Z" fill="#140608" />

              {/* Teeth / Jawline */}
              <g stroke="#1a1410" strokeWidth="0.9">
                <line x1="21" y1="35" x2="21" y2="40" />
                <line x1="24" y1="35" x2="24" y2="40" />
                <line x1="27" y1="35" x2="27" y2="40" />
                <line x1="19" y1="37.5" x2="29" y2="37.5" stroke="#251a14" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </>
  );
}
