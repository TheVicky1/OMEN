import { useState, useEffect, useCallback } from "react";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

interface FlickerTextProps {
  clean: string;
  cursed: string;
  className?: string;
  cursedClassName?: string;
  trigger?: "hover" | "interval" | "both";
  intervalMin?: number;
  intervalMax?: number;
}

/**
 * SpookBnB-inspired Interactive Dual-Reality Text Flicker:
 * Renders innocent clean UI copy by default. Intermittently (or on hover),
 * the text suffers an analog signal desync, chromatic displacement, and
 * momentarily exposes the entity's cursed truth before snapping back.
 */
export function FlickerText({
  clean,
  cursed,
  className = "",
  cursedClassName = "text-blood-glow",
  trigger = "both",
  intervalMin = 7000,
  intervalMax = 16000,
}: FlickerTextProps) {
  const [isGlitching, setIsGlitching] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const triggerGlitchBurst = useCallback(() => {
    if (!jumpscaresAllowed() || document.hidden) return;
    setIsGlitching(true);
    playCue("static");

    window.setTimeout(() => {
      setIsGlitching(false);
    }, 220 + Math.random() * 120);
  }, []);

  useEffect(() => {
    if (trigger === "hover") return;

    let timeoutId: number;
    const scheduleNext = () => {
      const delay = intervalMin + Math.random() * (intervalMax - intervalMin);
      timeoutId = window.setTimeout(() => {
        triggerGlitchBurst();
        scheduleNext();
      }, delay);
    };

    scheduleNext();
    return () => clearTimeout(timeoutId);
  }, [trigger, intervalMin, intervalMax, triggerGlitchBurst]);

  const active = isHovered || isGlitching;

  return (
    <span
      onMouseEnter={() => {
        if (trigger !== "interval") {
          setIsHovered(true);
          playCue("whisper");
        }
      }}
      onMouseLeave={() => {
        if (trigger !== "interval") {
          setIsHovered(false);
        }
      }}
      className={`relative inline-block transition-colors duration-150 cursor-default select-none ${className} ${
        active ? `${cursedClassName} drop-shadow-[0_0_12px_rgba(255,48,80,0.8)]` : ""
      }`}
    >
      {/* Glitch chromatic aberration split layers */}
      {active && (
        <>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none select-none text-[#ff3050] opacity-80"
            style={{
              clipPath: "inset(20% 0 35% 0)",
              transform: "translate(-2px, -1px)",
              filter: "blur(0.5px)",
            }}
          >
            {cursed}
          </span>
          <span
            aria-hidden
            className="absolute inset-0 pointer-events-none select-none text-[#00f0ff] opacity-60"
            style={{
              clipPath: "inset(50% 0 15% 0)",
              transform: "translate(2px, 1px)",
              filter: "blur(0.5px)",
            }}
          >
            {cursed}
          </span>
        </>
      )}

      {/* Primary visible text */}
      <span
        className={`transition-all duration-75 ${
          active ? "blur-[0.3px] font-mono tracking-wider" : ""
        }`}
      >
        {active ? cursed : clean}
      </span>
    </span>
  );
}
