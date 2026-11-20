import { useEffect, useRef } from "react";

/**
 * Flashlight component:
 * Follows mouse pointer with a directional torch beam.
 * High-performance GPU compositing (translate3d) with zero full-screen mask repaints.
 * Confined strictly to atmospheric dark margins/edges so it NEVER clashes
 * or overlaps with central typography, reading text, or UI buttons.
 * Uses the authentic, photographic dripping blood handprint.
 */
export function Flashlight() {
  const torchRef = useRef<HTMLDivElement>(null);
  const leftHandRef = useRef<HTMLDivElement>(null);
  const rightHandRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const torchEl = torchRef.current;
    if (!torchEl) return;

    let raf = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight * 0.4;
    let currX = targetX;
    let currY = targetY;

    const move = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const tick = () => {
      currX += (targetX - currX) * 0.18;
      currY += (targetY - currY) * 0.18;

      torchEl.style.transform = `translate3d(${currX - 350}px, ${currY - 350}px, 0)`;

      // Proximity-based illumination for margin handprints (calculated smoothly on GPU opacity)
      const W = window.innerWidth;
      const H = window.innerHeight;

      if (leftHandRef.current) {
        const leftHandX = W * 0.04;
        const leftHandY = H * 0.32;
        const distLeft = Math.hypot(currX - leftHandX, currY - leftHandY);
        const alphaLeft = Math.max(0.12, Math.min(0.85, 1 - distLeft / 500));
        leftHandRef.current.style.opacity = alphaLeft.toFixed(2);
      }

      if (rightHandRef.current) {
        const rightHandX = W * 0.96;
        const rightHandY = H * 0.65;
        const distRight = Math.hypot(currX - rightHandX, currY - rightHandY);
        const alphaRight = Math.max(0.1, Math.min(0.82, 1 - distRight / 500));
        rightHandRef.current.style.opacity = alphaRight.toFixed(2);
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45] overflow-hidden hidden [@media(pointer:fine)]:block"
    >
      {/* GPU-composited Smooth Torch Beam */}
      <div
        ref={torchRef}
        className="absolute top-0 left-0 h-[700px] w-[700px] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, rgba(255, 48, 80, 0.08) 0%, rgba(211, 18, 47, 0.04) 35%, transparent 70%)",
          willChange: "transform",
        }}
      />

      {/* Authentic Photographic Blood Handprint (Far Left Margin) */}
      <div
        ref={leftHandRef}
        className="absolute left-[1.5%] top-[22%] -rotate-12 transition-opacity duration-150"
        style={{ opacity: 0.15, willChange: "opacity" }}
      >
        <img
          src="/realistic-blood-handprint.png"
          alt=""
          className="h-56 w-56 object-contain filter drop-shadow-[0_0_15px_rgba(180,16,28,0.7)]"
        />
      </div>

      {/* Authentic Photographic Blood Handprint (Far Right Margin) */}
      <div
        ref={rightHandRef}
        className="absolute right-[1.5%] top-[58%] rotate-12 scale-x-[-1] transition-opacity duration-150"
        style={{ opacity: 0.12, willChange: "opacity" }}
      >
        <img
          src="/realistic-blood-handprint.png"
          alt=""
          className="h-64 w-64 object-contain filter drop-shadow-[0_0_18px_rgba(180,16,28,0.75)]"
        />
      </div>

      {/* Faint Edge Claw Scratches (Top Left Corner) */}
      <div className="absolute left-[3%] top-[65%] -rotate-45 opacity-35">
        <svg viewBox="0 0 140 100" className="h-28 w-36" aria-hidden>
          <path d="M15 10 C35 35 60 70 85 92" stroke="#d3122f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M35 8 C55 32 85 68 108 90" stroke="#d3122f" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M55 12 C75 38 108 72 128 94" stroke="#d3122f" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </div>

      {/* Faint Edge Claw Scratches (Top Right Corner) */}
      <div className="absolute right-[3%] top-[12%] rotate-12 opacity-30">
        <svg viewBox="0 0 140 100" className="h-24 w-32" aria-hidden>
          <path d="M15 10 C35 35 60 70 85 92" stroke="#d3122f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M35 8 C55 32 85 68 108 90" stroke="#d3122f" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M55 12 C75 38 108 72 128 94" stroke="#d3122f" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    </div>
  );
}
