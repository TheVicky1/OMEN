import { useEffect, useRef } from "react";

/**
 * Flashlight component:
 * Follows mouse pointer with an atmospheric, subtle directional torch beam.
 * High-performance GPU compositing (translate3d) with zero full-screen mask repaints.
 * Delivers gentle depth without cluttering or obstructing interactive UI elements.
 */
export function Flashlight() {
  const torchRef = useRef<HTMLDivElement>(null);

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
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[44] overflow-hidden hidden [@media(pointer:fine)]:block select-none"
    >
      {/* GPU-composited Smooth Torch Beam */}
      <div
        ref={torchRef}
        className="absolute top-0 left-0 h-[700px] w-[700px] rounded-full"
        style={{
          background:
            "radial-gradient(circle at center, rgba(255, 48, 80, 0.065) 0%, rgba(211, 18, 47, 0.03) 38%, transparent 70%)",
          willChange: "transform",
        }}
      />
    </div>
  );
}
