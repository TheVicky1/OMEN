import { useEffect, useRef, useState } from "react";

/**
 * Authentic Bloody Skull Cursor & Permanent Controlled-Dimness Spotlight:
 * 1. Permanent SpookBnB-style Controlled-Dimness:
 *    - The dimness of the whole website is MAINTAINED ALWAYS (even when moving to the taskbar/leaving window).
 *    - The bright spotlight area illuminates the content around the cursor when on the website.
 *    - When cursor leaves the website, the bright area smoothly closes, leaving the site safely dimmed.
 *    - Ember halo follows pointer position synchronously via its own ref.
 * 2. Realistic Bloody Skull Cursor:
 *    - Uses the extracted transparent bloody skull from the user's reference image (no black background).
 *    - Pure 1:1 hardware RAF tracking with 0ms input lag.
 *    - Responsive scale-[1.15] and crimson aura feedback when hovering interactive links/buttons.
 *    - Tactile recoil bite/compression animation on click (`scale-90`).
 */
export function BurningSkullCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const [isOnWebsite, setIsOnWebsite] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);

  useEffect(() => {
    // Only activate for fine pointer (desktop mouse) devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const cursorEl = cursorRef.current;
    const lightEl = lightRef.current;
    const haloEl = haloRef.current;
    if (!cursorEl || !lightEl) return;

    let posX = window.innerWidth / 2;
    let posY = window.innerHeight / 2;
    let rafId = 0;
    let active = false;

    const updatePosition = () => {
      cursorEl.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
      lightEl.style.setProperty("--lx", `${posX}px`);
      lightEl.style.setProperty("--ly", `${posY}px`);
      if (haloEl) {
        haloEl.style.setProperty("--lx", `${posX}px`);
        haloEl.style.setProperty("--ly", `${posY}px`);
      }
      rafId = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      posX = e.clientX;
      posY = e.clientY;

      if (!active) {
        active = true;
        setIsOnWebsite(true);
        cursorEl.style.opacity = "1";
        lightEl.style.setProperty("--spotlight-r", "320px");
        lightEl.style.setProperty("--spotlight-inner", "130px");
      }

      if (!rafId) {
        rafId = requestAnimationFrame(updatePosition);
      }
    };

    const onPointerOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'a, button, input, select, textarea, [role="button"], [role="tab"], .cursor-pointer'
        )
      ) {
        setIsInteractive(true);
      } else {
        setIsInteractive(false);
      }
    };

    const onPointerLeave = () => {
      active = false;
      setIsOnWebsite(false);
      setIsInteractive(false);
      cursorEl.style.opacity = "0";
      // When moving to taskbar or leaving window, shrink spotlight to 0:
      // The whole website maintains its controlled dark dimness always!
      lightEl.style.setProperty("--spotlight-r", "0px");
      lightEl.style.setProperty("--spotlight-inner", "0px");
    };

    const onMouseDown = () => setIsMouseDown(true);
    const onMouseUp = () => setIsMouseDown(false);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseover", onPointerOver, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });

    document.body.classList.add("cinematic-lantern-active");

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseover", onPointerOver);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.body.classList.remove("cinematic-lantern-active");
    };
  }, []);

  return (
    <>
      {/* ── Permanent Controlled-Dimness Spotlight Overlay (z-[48]) ── */}
      {/* NEVER fades away on mouseleave; whole website maintains dimness at all times */}
      <div
        ref={lightRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[48] overflow-hidden select-none opacity-100 hidden [@media(pointer:fine)]:block"
        style={{
          ["--lx" as string]: "50vw",
          ["--ly" as string]: "50vh",
          ["--spotlight-r" as string]: "0px",
          ["--spotlight-inner" as string]: "0px",
          background:
            "radial-gradient(circle var(--spotlight-r, 0px) at var(--lx, 50vw) var(--ly, 50vh), transparent 0px, transparent var(--spotlight-inner, 0px), rgba(4, 5, 8, 0.28) calc(var(--spotlight-inner, 0px) + 60px), rgba(4, 5, 8, 0.62) calc(var(--spotlight-inner, 0px) + 130px), rgba(3, 4, 7, 0.77) var(--spotlight-r, 0px), rgba(3, 4, 7, 0.80) 100%)",
          transition: "background 0.35s ease-out",
          willChange: "background",
        }}
      />

      {/* Subtle warm ember halo around the active spotlight edge (syncs coordinates via haloRef) */}
      <div
        ref={haloRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[47] overflow-hidden select-none opacity-40 transition-opacity duration-300 hidden [@media(pointer:fine)]:block"
        style={{
          ["--lx" as string]: "50vw",
          ["--ly" as string]: "50vh",
          opacity: isOnWebsite ? 0.45 : 0,
          background:
            "radial-gradient(circle 280px at var(--lx, 50vw) var(--ly, 50vh), transparent 0px, transparent 135px, rgba(255, 50, 30, 0.04) 175px, transparent 240px)",
        }}
      />

      {/* ── Authentic Transparent Bloody Skull Cursor ── */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none hidden [@media(pointer:fine)]:block"
      >
        <div
          ref={cursorRef}
          className="absolute -left-[14px] -top-[6px] opacity-0 transition-opacity duration-150"
          style={{ willChange: "transform" }}
        >
          <div
            className={`relative transition-transform duration-100 ease-out select-none ${
              isMouseDown ? "scale-90" : isInteractive ? "scale-[1.15]" : "scale-100"
            }`}
          >
            {/* Occult crimson back-glow on hover / interaction */}
            {isInteractive && (
              <div className="pointer-events-none absolute -inset-2 rounded-full bg-[#ff1a35]/25 blur-md animate-pulse" />
            )}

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
