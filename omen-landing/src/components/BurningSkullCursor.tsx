import { useEffect, useRef } from "react";

/**
 * Authentic Bloody Skull Cursor & Permanent Controlled-Dimness Spotlight:
 * - 0ms Direct Hardware Pointer Tracking: cursor updates synchronously on pointermove for instant 120Hz/240Hz tracking.
 * - Zero React Re-render Overhead: hover/click states are applied directly to DOM classList, avoiding virtual DOM pauses or cursor freezing.
 * - Controlled Dimness: maintains dim ambient lighting across the site with a centered spotlight illuminating the content.
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorScaleRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only activate for fine pointer (desktop mouse) devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const cursorEl = cursorRef.current;
    const cursorScaleEl = cursorScaleRef.current;
    const glowEl = glowRef.current;
    const lightEl = lightRef.current;
    if (!cursorEl || !lightEl) return;

    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let rafId = 0;
    let active = false;
    let isInteractive = false;
    let isMouseDown = false;

    // RAF loop only updates ambient spotlight shader variables to conserve GPU cycles
    const updateSpotlight = () => {
      lightEl.style.setProperty("--lx", `${posX}px`);
      lightEl.style.setProperty("--ly", `${posY}px`);
      rafId = 0;
    };

    const updateScaleClasses = () => {
      if (!cursorScaleEl) return;
      if (isMouseDown) {
        cursorScaleEl.className = "relative select-none scale-90";
      } else if (isInteractive) {
        cursorScaleEl.className = "relative select-none scale-[1.15]";
      } else {
        cursorScaleEl.className = "relative select-none scale-100";
      }
      if (glowEl) {
        glowEl.style.transform = isInteractive ? "scale(1.3)" : "scale(1)";
        glowEl.style.opacity = isInteractive ? "1" : "0.85";
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      posX = e.clientX;
      posY = e.clientY;

      // 0ms instant hardware-level transform update - eliminates any cursor lag or perceived stutter
      cursorEl.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;

      if (!active) {
        active = true;
        cursorEl.style.opacity = "1";
      }

      if (!rafId) {
        rafId = requestAnimationFrame(updateSpotlight);
      }
    };

    const onPointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const interactive = !!target?.closest(
        'a, button, input, select, textarea, [role="button"], [role="tab"], .cursor-pointer'
      );
      if (interactive !== isInteractive) {
        isInteractive = interactive;
        updateScaleClasses();
      }
    };

    const onPointerLeave = () => {
      active = false;
      isInteractive = false;
      cursorEl.style.opacity = "0";
      // Darkness overlay remains active so website never flashes/lights up when cursor is on taskbar
      updateScaleClasses();
    };

    const onMouseDown = () => {
      isMouseDown = true;
      updateScaleClasses();
    };

    const onMouseUp = () => {
      isMouseDown = false;
      updateScaleClasses();
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateSpotlight);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseover", onPointerOver, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });

    document.body.classList.add("cinematic-lantern-active");

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseover", onPointerOver);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.classList.remove("cinematic-lantern-active");
    };
  }, []);

  return (
    <>
      {/* ── Lantern spotlight removed per user request: zero patch around skull cursor ── */}
      <div ref={lightRef} aria-hidden style={{ display: "none" }} />

      {/* ── Authentic Transparent Bloody Skull Cursor (0ms hardware tracking) ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={cursorRef}
          className="absolute -left-[14px] -top-[6px] opacity-0 transition-opacity duration-150"
          style={{ willChange: "transform" }}
        >
          <div ref={cursorScaleRef} className="relative select-none scale-100">
            {/* Bright, radiant occult crimson halo directly around the skull */}
            <div
              ref={glowRef}
              aria-hidden
              className="pointer-events-none absolute -inset-3.5 rounded-full blur-[10px] transition-all duration-200"
              style={{
                opacity: 0.85,
                background:
                  "radial-gradient(circle, rgba(255, 30, 60, 0.95) 0%, rgba(240, 20, 50, 0.75) 40%, rgba(180, 10, 30, 0.4) 68%, transparent 100%)",
              }}
            />

            {/* The transparent bloody skull image with bright radiant multi-tier drop-shadow */}
            <img
              src="/bloody-skull-cursor.png"
              alt=""
              width={38}
              height={44}
              draggable={false}
              className="relative h-11 w-auto object-contain filter drop-shadow-[0_0_14px_rgba(255,30,60,0.95)] drop-shadow-[0_0_28px_rgba(255,15,45,0.7)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] pointer-events-none select-none"
            />
          </div>
        </div>
      </div>
    </>
  );
}
