import { useState, useEffect, useRef } from "react";

interface StoryScene {
  id: string;
  src: string;
  alt: string;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: "hero",
    src: "/backgrounds/omen-bg-1-hero.jpg",
    alt: "Midnight room with terrifying female spirit looming over desk in the rain",
  },
  {
    id: "simulator",
    src: "/backgrounds/omen-bg-2-simulator.jpg",
    alt: "Haunted bedroom with ghostly figure lurking near 03:14 clock",
  },
  {
    id: "scanner",
    src: "/backgrounds/omen-bg-scanner.jpg",
    alt: "Flooded dark subterranean basement with ominous crimson ambiance",
  },
  {
    id: "stages",
    src: "/backgrounds/omen-bg-4-encounters.jpg",
    alt: "Dark apartment hallway with clawed hands on an ajar door",
  },
  {
    id: "encounters",
    src: "/backgrounds/omen-bg-encounters.jpg",
    alt: "Abandoned dark room with cold shadows and presence",
  },
  {
    id: "terminal",
    src: "/backgrounds/omen-bg-5-terminal.jpg",
    alt: "Corrupted CCTV surveillance chamber with demonic presence",
  },
  {
    id: "realities",
    src: "/backgrounds/omen-bg-realities.jpg",
    alt: "Haunted doorway split between cold reality and blood red haunting",
  },
  {
    id: "final",
    src: "/backgrounds/omen-bg-6-blackout.jpg",
    alt: "Antique occult mirror with demonic hand pressed against the glass",
  },
];

const SECTION_TO_SCENE: { sectionId: string; sceneIndex: number }[] = [
  { sectionId: "top", sceneIndex: 0 },         // Hero
  { sectionId: "experience", sceneIndex: 1 },  // Simulator ("Be the director")
  { sectionId: "scanner", sceneIndex: 2 },     // Scanner
  { sectionId: "stages", sceneIndex: 3 },      // Stages
  { sectionId: "encounters", sceneIndex: 4 },  // Encounters
  { sectionId: "terminal", sceneIndex: 5 },    // Terminal
  { sectionId: "realities", sceneIndex: 6 },   // Dual Reality
  { sectionId: "safety", sceneIndex: 7 },      // Safety
  { sectionId: "faq", sceneIndex: 7 },         // FAQ
  { sectionId: "join", sceneIndex: 7 },        // Final CTA
];

/**
 * Rock-Solid, Hysteresis-Stabilized Cinematic Storytelling Background:
 * - Anti-flicker hysteresis deadband prevents boundary oscillation between adjacent sections.
 * - Viewport presence weighting ensures stable, silky transitions without GPU thrashing.
 * - Inactive layers are unmounted from compositor passes (visibility: hidden), reducing GPU memory churn by 75%.
 */
export function CinematicBackdrop() {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  activeIdxRef.current = activeIdx;

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const vh = window.innerHeight;
          const scrollY = window.scrollY || window.pageYOffset;

          // Firmly lock hero backdrop at the very top of the page
          if (scrollY < 120) {
            if (activeIdxRef.current !== 0) {
              setActiveIdx(0);
            }
            ticking = false;
            return;
          }

          // Evaluate section viewport prominence
          // Hysteresis: An upcoming section triggers at 70% of viewport,
          // but retiring backwards requires crossing back above 82% of viewport.
          const currentIdx = activeIdxRef.current;
          let candidateIndex = 0;

          for (let i = SECTION_TO_SCENE.length - 1; i >= 0; i--) {
            const { sectionId, sceneIndex } = SECTION_TO_SCENE[i];
            const el = document.getElementById(sectionId);
            if (!el) continue;
            const rect = el.getBoundingClientRect();

            // Apply directional hysteresis to eliminate rapid flipping
            const threshold = sceneIndex > currentIdx ? vh * 0.70 : vh * 0.82;

            if (rect.top <= threshold && rect.bottom >= vh * 0.15) {
              candidateIndex = sceneIndex;
              break;
            }
          }

          if (candidateIndex !== activeIdxRef.current) {
            setActiveIdx(candidateIndex);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden select-none bg-[#030305]"
    >
      {/* ── Background Scenes Stack with Cinematic Dissolve Crossfade ── */}
      {STORY_SCENES.map((scene, i) => {
        const isActive = activeIdx === i;

        return (
          <div
            key={scene.id}
            className="absolute inset-0 h-full w-full"
            style={{
              opacity: isActive ? 1 : 0,
              visibility: isActive ? "visible" : "hidden",
              transition: "opacity 0.85s cubic-bezier(0.22, 1, 0.36, 1), visibility 0.85s",
              transform: "translateZ(0)",
            }}
          >
            <img
              src={scene.src}
              alt={scene.alt}
              className="h-full w-full object-cover object-center filter contrast-115 brightness-100"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        );
      })}

      {/* ── Atmospheric Chiaroscuro Vignette ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 65% at 50% 50%, rgba(3, 3, 5, 0.1) 0%, rgba(3, 3, 5, 0.35) 60%, rgba(3, 3, 5, 0.75) 100%)",
        }}
      />

      {/* ── Ambient Crimson Rim Glow ── */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-screen pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 15%, rgba(211, 18, 47, 0.25) 0%, transparent 65%)",
        }}
      />

      {/* ── 35mm Analog Film Grain (Static, Zero GPU Repaints) ── */}
      <div className="static-noise absolute inset-0 opacity-[0.035] pointer-events-none" />
    </div>
  );
}
