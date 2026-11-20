import { useEffect, useRef } from "react";

/**
 * Flashlight component:
 * Follows mouse pointer with a directional torch beam.
 * Confined strictly to atmospheric dark margins/edges so it NEVER clashes
 * or overlaps with central typography, reading text, or UI buttons.
 * Uses the authentic, photographic dripping blood handprint.
 */
export function Flashlight() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    let cx = x;
    let cy = y;

    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };

    const tick = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      el.style.setProperty("--fx", `${cx}px`);
      el.style.setProperty("--fy", `${cy}px`);
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const mask = "radial-gradient(circle 240px at var(--fx) var(--fy), #000 0%, rgba(0,0,0,0.65) 55%, transparent 100%)";

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45] hidden [@media(pointer:fine)]:block"
      style={{ ["--fx" as string]: "50vw", ["--fy" as string]: "40vh" }}
    >
      {/* Ambient shadow gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 420px at var(--fx) var(--fy), rgba(8,8,13,0) 0%, rgba(8,8,13,0.2) 45%, rgba(8,8,13,0.65) 100%)",
        }}
      />

      {/* Realistic horror elements revealed ONLY at the margins/edges where they don't clash with content */}
      <div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask }}>
        {/* Authentic Photographic Blood Handprint (Far Left Margin) */}
        <div className="absolute left-[1.5%] top-[22%] -rotate-12 opacity-85">
          <img
            src="/realistic-blood-handprint.png"
            alt=""
            className="h-56 w-56 object-contain filter drop-shadow-[0_0_15px_rgba(180,16,28,0.7)]"
          />
        </div>

        {/* Authentic Photographic Blood Handprint (Far Right Margin) */}
        <div className="absolute right-[1.5%] top-[58%] rotate-12 opacity-80 scale-x-[-1]">
          <img
            src="/realistic-blood-handprint.png"
            alt=""
            className="h-64 w-64 object-contain filter drop-shadow-[0_0_18px_rgba(180,16,28,0.75)]"
          />
        </div>

        {/* Faint Edge Claw Scratches (Top Left Corner) */}
        <div className="absolute left-[3%] top-[65%] -rotate-45 opacity-60">
          <svg viewBox="0 0 140 100" className="h-28 w-36" aria-hidden>
            <path d="M15 10 C35 35 60 70 85 92" stroke="#d3122f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M35 8 C55 32 85 68 108 90" stroke="#d3122f" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M55 12 C75 38 108 72 128 94" stroke="#d3122f" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>

        {/* Faint Edge Claw Scratches (Top Right Corner) */}
        <div className="absolute right-[3%] top-[12%] rotate-12 opacity-50">
          <svg viewBox="0 0 140 100" className="h-24 w-32" aria-hidden>
            <path d="M15 10 C35 35 60 70 85 92" stroke="#d3122f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M35 8 C55 32 85 68 108 90" stroke="#d3122f" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M55 12 C75 38 108 72 128 94" stroke="#d3122f" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>

        {/* Subtle Declassified Stamp tucked into bottom corner */}
        <div className="absolute bottom-[3%] left-[3%] -rotate-3 opacity-65">
          <span className="stamp !border-[#d3122f] !text-xs !text-[#d3122f]">
            DECLASSIFIED // KIROWEEN 2026 ARCHIVE
          </span>
        </div>

        {/* Room Breach Badge tucked into bottom right corner */}
        <div className="absolute bottom-[3%] right-[3%] rotate-2 font-mono text-[10px] uppercase tracking-widest text-blood-glow/60">
          ROOM_404 // BIO-METRIC ENTITY FEED
        </div>
      </div>
    </div>
  );
}
