import { useEffect, useRef, useState } from "react";

/**
 * BurningSkullCursor:
 * An award-winning creative horror interaction matching SpookBnB's torchlight mechanic.
 * - Renders a frightening burning skull with animated flame tongues and glowing demonic red eyes.
 * - Casts an organic, flickering firelight lantern onto the page content.
 * - Updates global CSS variables (--cursor-x, --cursor-y) so nearby dimmed text illuminates in the firelight.
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const [isHoveringInteractive, setIsHoveringInteractive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only activate for pointer (mouse) devices, not touch
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = 0;
    let flickerPhase = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) setVisible(true);

      // Check if hovering over clickable or interactive element
      const target = e.target as HTMLElement | null;
      if (target) {
        const isClickable = Boolean(
          target.closest("button, a, input, [role='button'], .cursor-pointer, .interactive-torch")
        );
        setIsHoveringInteractive(isClickable);
      }

      // Update document root coordinates for CSS light-catchers
      document.documentElement.style.setProperty("--cursor-x", `${targetX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${targetY}px`);
    };

    const onPointerLeave = () => {
      setVisible(false);
    };

    const render = () => {
      // Fluid lerp smoothing (60-120fps)
      currentX += (targetX - currentX) * 0.24;
      currentY += (targetY - currentY) * 0.24;

      // Organic firelight flicker
      flickerPhase += 0.08;
      const flickerScale = 1.0 + Math.sin(flickerPhase) * 0.03 + (Math.random() - 0.5) * 0.02;
      const flickerOpacity = 0.92 + Math.cos(flickerPhase * 1.5) * 0.08;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      if (lightRef.current) {
        lightRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${flickerScale})`;
        lightRef.current.style.opacity = `${flickerOpacity}`;
      }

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
  }, [visible]);

  return (
    <>
      {/* ── Fiery Ambient Light Emitter (Reveals Dimmed Page Content) ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[42] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={lightRef}
          className="absolute -left-[320px] -top-[320px] h-[640px] w-[640px] rounded-full mix-blend-screen transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255, 90, 30, 0.24) 0%, rgba(220, 35, 25, 0.14) 38%, rgba(140, 10, 15, 0.05) 65%, transparent 75%)",
            willChange: "transform, opacity",
            opacity: visible ? 1 : 0,
          }}
        />
      </div>

      {/* ── The Burning Skull Cursor Itself ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[999] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={cursorRef}
          className={`absolute -left-6 -top-7 transition-opacity duration-200 ${
            visible ? "opacity-100" : "opacity-0"
          }`}
          style={{ willChange: "transform" }}
        >
          {/* Flame Embers Particles (Rising Smoke & Sparks) */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none">
            <span className="spark spark-1" />
            <span className="spark spark-2" />
            <span className="spark spark-3" />
          </div>

          {/* SVG Burning Skull */}
          <div
            className={`relative transition-transform duration-200 ${
              isHoveringInteractive ? "scale-125" : "scale-100"
            }`}
          >
            <svg
              width="48"
              height="54"
              viewBox="0 0 48 54"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_0_12px_rgba(255,50,20,0.85)] filter"
            >
              <defs>
                {/* Fire Gradient */}
                <linearGradient id="skullFireGrad" x1="24" y1="0" x2="24" y2="34" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#fff5a0" />
                  <stop offset="25%" stopColor="#ff8500" />
                  <stop offset="65%" stopColor="#d3122f" />
                  <stop offset="100%" stopColor="#4a0008" />
                </linearGradient>

                {/* Skull Bone Gradient */}
                <linearGradient id="skullBoneGrad" x1="14" y1="16" x2="34" y2="48" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f3eee3" />
                  <stop offset="50%" stopColor="#c5bea8" />
                  <stop offset="100%" stopColor="#5a5243" />
                </linearGradient>

                {/* Demonic Eye Glow */}
                <radialGradient id="eyeDemonGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="30%" stopColor="#ff002b" />
                  <stop offset="100%" stopColor="#450007" />
                </radialGradient>
              </defs>

              {/* ── Dancing Fire Flames on Crown ── */}
              <g className="flame-group">
                {/* Main Center Flame Tongue */}
                <path
                  d="M24 0C24 0 20 8 20 14C20 17.5 21.8 20.5 24 22C26.2 20.5 28 17.5 28 14C28 8 24 0 24 0Z"
                  fill="url(#skullFireGrad)"
                  className="flame-tongue-center"
                />
                {/* Left Flame Tongue */}
                <path
                  d="M17 5C17 5 12 11 13 17C13.5 19.5 15.5 22 18 23C19 21 19.5 18 19 15C18.5 12 17 5 17 5Z"
                  fill="url(#skullFireGrad)"
                  className="flame-tongue-left"
                />
                {/* Right Flame Tongue */}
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

              {/* Temporal Bone Depressions & Cracks */}
              <path d="M24 14V19" stroke="#7a7060" strokeWidth="0.8" strokeLinecap="round" />
              <path d="M22 16L20 18" stroke="#7a7060" strokeWidth="0.7" strokeLinecap="round" />
              <path d="M25 17L28 19" stroke="#7a7060" strokeWidth="0.7" strokeLinecap="round" />

              {/* ── Demonic Glowing Red Eye Sockets ── */}
              <ellipse cx="19.5" cy="25" rx="3.5" ry="4.5" fill="#120204" />
              <ellipse cx="28.5" cy="25" rx="3.5" ry="4.5" fill="#120204" />
              <circle cx="19.5" cy="25.2" r="2.2" fill="url(#eyeDemonGlow)" />
              <circle cx="28.5" cy="25.2" r="2.2" fill="url(#eyeDemonGlow)" />

              {/* Pear-shaped Nasal Cavity */}
              <path d="M24 28.5L22.5 32H25.5L24 28.5Z" fill="#140608" />

              {/* ── Skull Teeth / Jawline ── */}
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
