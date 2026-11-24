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
        glowEl.style.display = isInteractive ? "block" : "none";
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
      {/* ── Permanent Controlled-Dimness Patchy Horror Lantern Spotlight (z-[48], non-circular organic mottled falloff, 10% reduced radius) ── */}
      <div
        ref={lightRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[48] overflow-hidden select-none opacity-100 hidden [@media(pointer:fine)]:block"
        style={{
          ["--lx" as string]: "50vw",
          ["--ly" as string]: "50vh",
          background: [
            /* Patchy irregular dark shadow intrusions that break the circle into organic ragged horror patches */
            "radial-gradient(ellipse 115px 75px at calc(var(--lx, 50vw) - 68px) calc(var(--ly, 50vh) - 38px), rgba(2, 2, 4, 0.52) 0%, rgba(2, 2, 4, 0.28) 42%, transparent 75%)",
            "radial-gradient(ellipse 95px 68px at calc(var(--lx, 50vw) + 52px) calc(var(--ly, 50vh) + 48px), rgba(2, 2, 4, 0.48) 0%, rgba(2, 2, 4, 0.22) 48%, transparent 75%)",
            "radial-gradient(ellipse 85px 80px at calc(var(--lx, 50vw) - 48px) calc(var(--ly, 50vh) + 58px), rgba(2, 2, 4, 0.44) 0%, transparent 70%)",
            "radial-gradient(ellipse 78px 65px at calc(var(--lx, 50vw) + 62px) calc(var(--ly, 50vh) - 45px), rgba(2, 2, 4, 0.42) 0%, transparent 68%)",
            "radial-gradient(ellipse 55px 42px at calc(var(--lx, 50vw) + 12px) calc(var(--ly, 50vh) - 18px), rgba(2, 2, 4, 0.18) 0%, transparent 80%)",
            /* Core beam with 10% reduced radius (252px x 205px) */
            "radial-gradient(ellipse 252px 205px at calc(var(--lx, 50vw) - 10px) calc(var(--ly, 50vh) + 6px), transparent 0px, transparent 34px, rgba(2, 2, 4, 0.06) 56px, rgba(2, 2, 4, 0.17) 98px, rgba(2, 2, 4, 0.35) 150px, rgba(2, 2, 4, 0.58) 200px, rgba(2, 2, 4, 0.82) 248px, rgba(2, 2, 4, 0.82) 100%)",
          ].join(", "),
        }}
      />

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
            {/* Occult crimson back-glow on hover / interaction */}
            <div
              ref={glowRef}
              style={{ display: "none" }}
              className="pointer-events-none absolute -inset-2 rounded-full bg-[#ff1a35]/25 blur-md animate-pulse"
            />

            {/* The transparent bloody skull image (background removed) */}
            <img
              src="/bloody-skull-cursor.png"
              alt=""
              width={38}
              height={44}
              draggable={false}
              className="h-11 w-auto object-contain filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] drop-shadow-[0_0_10px_rgba(200,20,30,0.55)] pointer-events-none select-none"
            />
          </div>
        </div>
      </div>
    </>
  );
}
