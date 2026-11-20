import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { jumpscaresAllowed } from "../hooks/fx";
import { playCue } from "../hooks/audio";

interface HandprintInstance {
  id: string;
  asset: string;
  side: "left" | "right";
  topPct: number;
  rotation: number;
  scale: number;
  flipped: boolean;
  dripOriginX: number; // percentage within handprint width
  dripOriginY: number; // percentage within handprint height
  revealed: boolean;
  dripStarted: boolean;
}

const HANDPRINT_ASSETS = [
  { src: "/handprint-full.png", dripX: 48, dripY: 82 },
  { src: "/handprint-smeared.png", dripX: 52, dripY: 88 },
  { src: "/handprint-partial.png", dripX: 38, dripY: 78 },
  { src: "/handprint-fingers.png", dripX: 62, dripY: 72 },
  { src: "/handprint-dried.png", dripX: 45, dripY: 80 },
];

// Strictly peripheral safe spawn locations that never overlap reading columns or buttons
const SAFE_POSITIONS: { side: "left" | "right"; topPct: number }[] = [
  { side: "left", topPct: 22 },
  { side: "left", topPct: 42 },
  { side: "left", topPct: 68 },
  { side: "right", topPct: 26 },
  { side: "right", topPct: 54 },
  { side: "right", topPct: 76 },
];

export function ParanormalHandprints() {
  const [handprints, setHandprints] = useState<HandprintInstance[]>([]);
  const hoveredIds = useRef<Set<string>>(new Set());
  const soundCooldown = useRef(0);

  const createHandprint = useCallback(
    (existingSide?: "left" | "right"): HandprintInstance => {
      // Pick position that doesn't conflict with existing side
      const validPositions = existingSide
        ? SAFE_POSITIONS.filter((p) => p.side !== existingSide)
        : SAFE_POSITIONS;
      const pos = validPositions[Math.floor(Math.random() * validPositions.length)];
      const assetData = HANDPRINT_ASSETS[Math.floor(Math.random() * HANDPRINT_ASSETS.length)];

      return {
        id: "hp-" + Math.random().toString(36).slice(2, 9),
        asset: assetData.src,
        side: pos.side,
        topPct: pos.topPct + (Math.random() * 8 - 4),
        rotation: (Math.random() - 0.5) * 32,
        scale: 0.88 + Math.random() * 0.25,
        flipped: Math.random() > 0.5,
        dripOriginX: assetData.dripX,
        dripOriginY: assetData.dripY,
        revealed: false,
        dripStarted: false,
      };
    },
    []
  );

  // Initialize with 1 or 2 faint ambient handprints in peripheral space
  useEffect(() => {
    if (!jumpscaresAllowed()) return;

    const first = createHandprint();
    const initial = [first, createHandprint(first.side)];
    setHandprints(initial);

    let cycleTimer: number;

    const runLifecycle = () => {
      if (document.hidden) {
        cycleTimer = window.setTimeout(runLifecycle, 15000);
        return;
      }

      setHandprints((prev) => {
        // If an item is hovered, protect it from disappearing
        const unhovered = prev.filter((hp) => !hoveredIds.current.has(hp.id));
        if (unhovered.length === 0) return prev;

        // Replace one unhovered handprint with a new one in another position
        const toRemove = unhovered[0];
        const remaining = prev.filter((hp) => hp.id !== toRemove.id);
        const newInstance = createHandprint(remaining[0]?.side);
        return [...remaining, newInstance];
      });

      // Randomized lifecycle cycle between 20s and 34s
      cycleTimer = window.setTimeout(runLifecycle, 22000 + Math.random() * 12000);
    };

    cycleTimer = window.setTimeout(runLifecycle, 18000);
    return () => clearTimeout(cycleTimer);
  }, [createHandprint]);

  const onHoverEnter = (id: string) => {
    hoveredIds.current.add(id);

    setHandprints((prev) =>
      prev.map((hp) => (hp.id === id ? { ...hp, revealed: true, dripStarted: true } : hp))
    );

    // Audio cue on discovery (throttled)
    const now = performance.now();
    if (now - soundCooldown.current > 8000) {
      soundCooldown.current = now;
      playCue("breath");
    }
  };

  const onHoverLeave = (id: string) => {
    hoveredIds.current.delete(id);
    setHandprints((prev) =>
      prev.map((hp) => (hp.id === id ? { ...hp, revealed: false } : hp))
    );
  };

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[46] overflow-hidden select-none"
    >
      <AnimatePresence>
        {handprints.map((hp) => {
          const isLeft = hp.side === "left";
          // Resting state is faint (0.05); revealed state is deep crimson (0.65)
          const currentOpacity = hp.revealed ? 0.68 : 0.055;

          return (
            <motion.div
              key={hp.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: currentOpacity }}
              exit={{ opacity: 0, transition: { duration: 2.8, ease: "easeOut" } }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              onPointerEnter={() => onHoverEnter(hp.id)}
              onPointerLeave={() => onHoverLeave(hp.id)}
              className="pointer-events-auto absolute cursor-crosshair transition-all duration-700"
              style={{
                top: `${hp.topPct}%`,
                [isLeft ? "left" : "right"]: "1.8%",
                transform: `rotate(${hp.rotation}deg) scale(${hp.scale}) ${
                  hp.flipped ? "scaleX(-1)" : ""
                }`,
                willChange: "transform, opacity",
              }}
            >
              {/* Handprint Visual */}
              <div className="relative">
                <img
                  src={hp.asset}
                  alt=""
                  className={`h-48 w-48 object-contain transition-all duration-700 sm:h-56 sm:w-56 ${
                    hp.revealed
                      ? "filter drop-shadow-[0_0_18px_rgba(200,16,32,0.85)] brightness-110"
                      : "filter drop-shadow-[0_0_6px_rgba(120,4,12,0.3)] brightness-90"
                  }`}
                  loading="lazy"
                  decoding="async"
                />

                {/* Physically Originating Realistic Blood Drip Stream */}
                {hp.dripStarted && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{
                      height: hp.revealed ? 120 : 65,
                      opacity: hp.revealed ? 0.85 : 0.35,
                    }}
                    transition={{
                      height: { duration: 3.2, ease: [0.25, 0.1, 0.25, 1] },
                      opacity: { duration: 0.8 },
                    }}
                    className="absolute w-[2.4px] rounded-b-full shadow-[0_0_8px_rgba(180,10,24,0.7)]"
                    style={{
                      left: `${hp.dripOriginX}%`,
                      top: `${hp.dripOriginY}%`,
                      background: "linear-gradient(180deg, rgba(140,6,18,0.95), rgba(70,0,8,0.9) 80%, rgba(200,20,38,1))",
                      transformOrigin: "top center",
                    }}
                  >
                    {/* Accumulated Droplet Head */}
                    <div
                      className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full shadow-[0_0_6px_rgba(255,40,60,0.8)]"
                      style={{
                        background: "radial-gradient(circle at 35% 35%, #ff2b48 0%, #7e0410 70%, #200003 100%)",
                      }}
                    />
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
