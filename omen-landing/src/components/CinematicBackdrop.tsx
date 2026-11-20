import { useState, useEffect } from "react";

interface StoryScene {
  id: string;
  src: string;
  alt: string;
  targetSection: string;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: "hero",
    src: "/backgrounds/omen-bg-1-hero.jpg",
    alt: "Midnight apartment desk overlooking a figure in the rain",
    targetSection: "top",
  },
  {
    id: "simulator",
    src: "/backgrounds/omen-bg-2-simulator.jpg",
    alt: "Dimly lit room with an empty chair and a looming shadow",
    targetSection: "experience",
  },
  {
    id: "archive",
    src: "/backgrounds/omen-bg-3-archive.jpg",
    alt: "Abandoned bedroom with a disconnected glowing laptop",
    targetSection: "incidents",
  },
  {
    id: "encounters",
    src: "/backgrounds/omen-bg-4-encounters.jpg",
    alt: "Dark apartment hallway with clawed hands on an ajar door",
    targetSection: "encounters",
  },
  {
    id: "terminal",
    src: "/backgrounds/omen-bg-5-terminal.jpg",
    alt: "Concrete surveillance bunker with multiple glowing monitors",
    targetSection: "terminal",
  },
  {
    id: "final",
    src: "/backgrounds/omen-bg-6-blackout.jpg",
    alt: "Pitch black office with entity visible in the monitor reflection",
    targetSection: "join",
  },
];

/**
 * High-Performance SpookBnB-inspired Storytelling Background:
 * Smoothly crossfades between 6 consistent cinematic horror environments
 * as the visitor scrolls through the narrative of the OMEN call.
 * Fixed in background with deep vignette to preserve text contrast.
 */
export function CinematicBackdrop() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [eyeGlow, setEyeGlow] = useState(0.2);

  useEffect(() => {
    let ticking = false;

    const calculateActiveScene = () => {
      const scrollY = window.scrollY + window.innerHeight * 0.45;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollFraction = Math.min(1, Math.max(0, scrollY / (docHeight || 1)));

      // Map scroll fraction into 6 scene indices
      const index = Math.min(
        STORY_SCENES.length - 1,
        Math.floor(scrollFraction * STORY_SCENES.length)
      );

      setActiveIdx(index);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(calculateActiveScene);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    calculateActiveScene();

    // Occasional breathing / sinister pulse of the entity's glowing eyes in darkness (Ref: user upload)
    const eyeInterval = setInterval(() => {
      setEyeGlow(0.15 + Math.random() * 0.55);
    }, 4500);

    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(eyeInterval);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#030407]"
    >
      {/* ── Sequential Storytelling Photographic Environments ── */}
      {STORY_SCENES.map((scene, i) => (
        <div
          key={scene.id}
          className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{
            opacity: activeIdx === i ? 0.65 : 0,
            transform: `scale(${activeIdx === i ? 1.02 : 1.0})`,
            transition: "opacity 1.2s ease-in-out, transform 8s ease-out",
          }}
        >
          <img
            src={scene.src}
            alt={scene.alt}
            className="h-full w-full object-cover object-center filter contrast-125 brightness-90 saturate-85"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
        </div>
      ))}

      {/* ── Terrifying Sinister Entity Presence (Glowing Demonic Eyes peering from the shadows) ── */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-in-out"
        style={{ opacity: eyeGlow }}
      >
        {/* Left Eye */}
        <div
          className="absolute left-[44%] top-[34%] h-3.5 w-6 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, #ff0824 0%, #a00412 50%, rgba(20,0,2,0) 80%)",
            boxShadow:
              "0 0 25px 6px rgba(255, 12, 36, 0.6), 0 0 50px 15px rgba(180, 0, 20, 0.35)",
            filter: "blur(0.5px)",
          }}
        />
        {/* Right Eye */}
        <div
          className="absolute left-[56%] top-[34%] h-3.5 w-6 rounded-full"
          style={{
            background:
              "radial-gradient(ellipse at center, #ff0824 0%, #a00412 50%, rgba(20,0,2,0) 80%)",
            boxShadow:
              "0 0 25px 6px rgba(255, 12, 36, 0.6), 0 0 50px 15px rgba(180, 0, 20, 0.35)",
            filter: "blur(0.5px)",
          }}
        />
      </div>

      {/* ── Deep Chiaroscuro Atmospheric Vignette (Balanced for Storytelling & Contrast) ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(4, 5, 8, 0.42) 0%, rgba(3, 4, 7, 0.78) 60%, #030407 100%)",
        }}
      />

      {/* ── Subtle Cold Moonlight / Ambient Burgundy Rim Light ── */}
      <div
        className="absolute inset-0 opacity-20 mix-blend-screen"
        style={{
          background:
            "radial-gradient(circle at 50% 20%, rgba(211, 18, 47, 0.22) 0%, transparent 65%)",
        }}
      />

      {/* ── 35mm Analog Film Grain ── */}
      <div className="static-noise absolute inset-0 opacity-[0.035]" />
    </div>
  );
}
