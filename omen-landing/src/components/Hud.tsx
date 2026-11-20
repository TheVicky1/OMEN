import { useEffect, useRef } from "react";

const pad = (n: number, l = 2) => String(n).padStart(l, "0");

/**
 * Fictional theatrical HUD overlay with local system clock.
 * Optimized with direct DOM text mutation to eliminate React re-render churn.
 */
export function Hud() {
  const timeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = timeRef.current;
    if (!el) return;

    const update = () => {
      const now = new Date();
      const d = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
      const t = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}.${pad(now.getMilliseconds(), 3)}`;
      el.textContent = `${d} · ${t}`;
    };

    update();
    const id = window.setInterval(update, 60);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed bottom-4 left-4 z-[55] hidden sm:block font-mono text-[10px] uppercase leading-relaxed tracking-[0.18em] text-bone-dim/80 md:text-[11px] select-none"
    >
      <div className="flex items-center gap-2 text-blood-glow">
        <span className="rec-dot h-2 w-2 rounded-full bg-blood-glow" /> OMEN // TRANSMISSION
      </div>
      <div className="text-bone-mute text-[9.5px]">ACTIVE CALL PROTOCOL</div>
      <div ref={timeRef} className="tabular-nums text-bone-dim/70" />
    </div>
  );
}
