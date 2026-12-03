import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { playCue } from "../hooks/audio";
import { PlatformTransitionOverlay } from "./PlatformTransitionOverlay";

const SKULL_CONFRONTATION_IMAGE = "/bloody-skull-cursor.png";
const PLATFORM_URL = import.meta.env.VITE_PLATFORM_URL || "http://localhost:5173";
const REDIRECT_AFTER_MS = 45_000;
const DARKEN_START_MS = 35_000;

export function OneWayDescentController({ active = true }: { active?: boolean }) {
  const [scrollLockedOpen, setScrollLockedOpen] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  const [darknessIntensity, setDarknessIntensity] = useState(0);
  const [enteringPlatform, setEnteringPlatform] = useState(false);

  const maxScrollYRef = useRef(0);
  const lastWarnRef = useRef(0);
  const warnTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const redirectedRef = useRef(false);

  const showScrollLocked = () => {
    const now = Date.now();
    if (now - lastWarnRef.current < 1400) return;
    lastWarnRef.current = now;
    playCue("static");
    setScrollLockedOpen(true);
    if (warnTimerRef.current) window.clearTimeout(warnTimerRef.current);
    warnTimerRef.current = window.setTimeout(() => {
      setScrollLockedOpen(false);
    }, 1600);
  };

  // 1. One-way downward scroll lock across the entire dark theme site
  useEffect(() => {
    if (!active) return;

    maxScrollYRef.current = Math.max(maxScrollYRef.current, window.scrollY);

    const checkBottom = () => {
      const docHeight = document.documentElement.scrollHeight;
      const reached = window.scrollY + window.innerHeight >= docHeight - 160;
      setAtBottom(reached);
    };

    const onScroll = () => {
      const y = window.scrollY;
      if (y > maxScrollYRef.current) {
        maxScrollYRef.current = y;
      } else if (y < maxScrollYRef.current - 12) {
        window.scrollTo({ top: maxScrollYRef.current, behavior: "instant" as ScrollBehavior });
        showScrollLocked();
      }
      checkBottom();
    };

    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < -4 && window.scrollY <= maxScrollYRef.current) {
        e.preventDefault();
        showScrollLocked();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setScrollLockedOpen(false);
        return;
      }
      if (["ArrowUp", "PageUp", "Home"].includes(e.key)) {
        e.preventDefault();
        showScrollLocked();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY ?? touchStartYRef.current;
      // Finger dragging downward = scrolling page upward
      if (currentY - touchStartYRef.current > 18) {
        e.preventDefault();
        showScrollLocked();
      }
    };

    checkBottom();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      if (warnTimerRef.current) window.clearTimeout(warnTimerRef.current);
    };
  }, [active]);

  // 2. 45-second timed darkening effect + redirect to platform
  useEffect(() => {
    if (!active) return;

    const startTime = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startTime;

      if (elapsed >= DARKEN_START_MS) {
        const progress = Math.min(
          1,
          (elapsed - DARKEN_START_MS) / (REDIRECT_AFTER_MS - DARKEN_START_MS)
        );
        setDarknessIntensity(progress);
      }

      if (elapsed >= REDIRECT_AFTER_MS && !redirectedRef.current) {
        redirectedRef.current = true;
        window.clearInterval(interval);
        setEnteringPlatform(true);
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [active]);

  const a = darknessIntensity;
  const clearRadius = Math.max(12, 78 - a * 66).toFixed(1);
  const midRadius = Math.max(38, 98 - a * 52).toFixed(1);
  const edgeAlpha = Math.min(a * 0.98, 0.99).toFixed(3);
  const midAlpha = Math.min(a * 0.65, 0.88).toFixed(3);
  const centerAlpha = Math.min(Math.max(0, (a - 0.5) * 1.1), 0.72).toFixed(3);
  const crimsonAlpha = Math.min(Math.max(0, (a - 0.65) * 0.45), 0.2).toFixed(3);
  const saturatePct = Math.round(100 - a * 58);
  const contrastPct = Math.round(100 + a * 10);

  const irisGradient = [
    `radial-gradient(ellipse 95% 88% at 50% 46%, rgba(5,6,10,${centerAlpha}) 0%, rgba(6,8,13,${centerAlpha}) ${clearRadius}%, rgba(5,6,11,${midAlpha}) ${midRadius}%, rgba(3,4,8,${edgeAlpha}) 100%)`,
    `radial-gradient(ellipse 65% 55% at 0% 0%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 72%)`,
    `radial-gradient(ellipse 65% 55% at 100% 0%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 72%)`,
    `radial-gradient(ellipse 70% 60% at 0% 100%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 75%)`,
    `radial-gradient(ellipse 70% 60% at 100% 100%, rgba(3,4,8,${edgeAlpha}) 0%, transparent 75%)`,
    `radial-gradient(ellipse 80% 50% at 50% 100%, rgba(42,6,10,${crimsonAlpha}) 0%, transparent 70%)`,
  ].join(", ");

  return (
    <>
      <PlatformTransitionOverlay active={enteringPlatform} targetUrl={PLATFORM_URL} />
      {/* Subtle Bottom Scroll Down Prompt */}
      {!atBottom && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed bottom-4 left-1/2 z-[45] -translate-x-1/2 select-none"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#B52B3C]/30 bg-black/75 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#E8DFD4]/85 backdrop-blur-md shadow-[0_0_20px_rgba(181,43,60,0.25)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff122f] animate-pulse" />
            <span>Scroll Down to Join</span>
          </span>
        </div>
      )}

      {/* Global SCROLL LOCKED Confrontation Overlay */}
      <AnimatePresence>
        {scrollLockedOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            onClick={() => setScrollLockedOpen(false)}
            className="fixed inset-0 z-[120] flex cursor-pointer flex-col items-center justify-center p-6 select-none backdrop-blur-md"
            style={{
              background:
                "radial-gradient(circle at center, rgba(143, 29, 44, 0.45) 0%, rgba(6, 4, 8, 0.96) 65%, #020204 100%)",
            }}
          >
            <div className="relative mb-6 flex items-center justify-center">
              <div className="absolute -inset-10 rounded-full bg-[#ff122f]/25 blur-3xl animate-pulse" />
              <img
                src={SKULL_CONFRONTATION_IMAGE}
                alt=""
                className="relative max-h-[170px] max-w-[240px] object-contain filter drop-shadow-[0_0_35px_rgba(255,18,47,0.95)] contrast-125"
              />
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl md:text-6xl uppercase tracking-[0.2em] font-bold text-[#F5EFE6] text-center drop-shadow-[0_0_35px_rgba(255,18,47,0.95)] leading-tight">
              SCROLL LOCKED
            </h2>

            <p className="mt-4 font-mono text-xs sm:text-sm uppercase tracking-[0.25em] text-[#B52B3C] text-center drop-shadow-[0_0_12px_rgba(255,18,47,0.6)] font-semibold">
              SCROLL DOWN TO SUMMON OMEN
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 45s Timed Darkness Takeover Overlay (matching omen-light DarknessOverlay) */}
      {a > 0.01 && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9000,
            pointerEvents: "none",
            backgroundImage: irisGradient,
            backdropFilter: a > 0.25 ? `saturate(${saturatePct}%) contrast(${contrastPct}%)` : undefined,
            WebkitBackdropFilter: a > 0.25 ? `saturate(${saturatePct}%) contrast(${contrastPct}%)` : undefined,
            transition: "opacity 0.6s ease",
            opacity: 1,
            willChange: "opacity",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: "-12%",
              pointerEvents: "none",
              opacity: Math.min(a * 0.75, 0.7),
              backgroundImage: [
                "radial-gradient(ellipse 48% 36% at 18% 22%, rgba(4,5,9,0.75) 0%, transparent 70%)",
                "radial-gradient(ellipse 44% 40% at 84% 76%, rgba(4,5,9,0.75) 0%, transparent 70%)",
                "radial-gradient(ellipse 55% 30% at 75% 15%, rgba(8,10,16,0.55) 0%, transparent 65%)",
              ].join(", "),
            }}
          />
        </div>
      )}
    </>
  );
}
