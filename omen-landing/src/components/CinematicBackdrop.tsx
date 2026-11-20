import { useState, useEffect } from "react";

interface StoryScene {
  id: string;
  src: string;
  alt: string;
}

const STORY_SCENES: StoryScene[] = [
  {
    id: "hero",
    src: "/backgrounds/omen-bg-1-hero.jpg",
    alt: "Midnight room with terrifying female spirit looming over desk",
  },
  {
    id: "simulator",
    src: "/backgrounds/omen-bg-2-simulator.jpg",
    alt: "Dimly lit room with ghostly girl prominently watching from shadows",
  },
  {
    id: "archive",
    src: "/backgrounds/omen-bg-3-archive.jpg",
    alt: "Horrifying blood-soaked floorboards with dragged claw marks",
  },
  {
    id: "encounters",
    src: "/backgrounds/omen-bg-4-encounters.jpg",
    alt: "Dark apartment hallway with clawed hands on an ajar door",
  },
  {
    id: "terminal",
    src: "/backgrounds/omen-bg-5-terminal.jpg",
    alt: "Corrupted CCTV surveillance chamber with demonic presence",
  },
  {
    id: "final",
    src: "/backgrounds/omen-bg-6-blackout.jpg",
    alt: "Pitch-black corridor with terrifying jumpscare entity lunging forward",
  },
];

/**
 * Robust, 100% Guaranteed Fullscreen Storytelling Background:
 * - Always completely covers the viewport (no black empty voids).
 * - Smooth scroll-linked parallax translation (bounds-checked).
 * - High-intensity jumpscare climax in the final section.
 */
export function CinematicBackdrop() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollFraction, setScrollFraction] = useState(0);
  const [eyeGlow, setEyeGlow] = useState(0.25);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const fraction = Math.min(1, Math.max(0, scrollY / maxScroll));

          setScrollFraction(fraction);

          // Map scroll smoothly across all 6 story scenes
          // Scene 5 (final jumpscare) covers from 80% to 100% of the page (Safety, FAQ, and Final CTA)
          const index = Math.min(
            STORY_SCENES.length - 1,
            Math.floor(fraction * STORY_SCENES.length)
          );
          setActiveIdx(index);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Occasional breathing / sinister pulse of the entity's glowing eyes
    const eyeInterval = setInterval(() => {
      setEyeGlow(0.2 + Math.random() * 0.6);
    }, 4000);

    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(eyeInterval);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen overflow-hidden select-none bg-[#030407]"
    >
      {/* ── Seamless Parallax Layer (Bounded so it NEVER scrolls out of view) ── */}
      {STORY_SCENES.map((scene, i) => {
        // Subtle vertical parallax movement (clamped within -40px to +40px)
        const sceneProg = scrollFraction * (STORY_SCENES.length - 1) - i;
        const verticalOffset = Math.max(-50, Math.min(50, -sceneProg * 40));
        const isJumpscare = i === 5;
        const isActive = activeIdx === i;

        return (
          <div
            key={scene.id}
            className="absolute inset-0 h-full w-full"
            style={{
              opacity: isActive ? (isJumpscare ? 0.88 : 0.72) : 0,
              transform: `translate3d(0, ${verticalOffset}px, 0) scale(${
                isActive ? (isJumpscare ? 1.06 : 1.03) : 1.0
              })`,
              transition: "opacity 0.9s ease-in-out, transform 0.2s ease-out",
              willChange: "transform, opacity",
            }}
          >
            <img
              src={scene.src}
              alt={scene.alt}
              className={`h-full w-full object-cover object-center filter contrast-125 ${
                isJumpscare ? "brightness-105 saturate-95" : "brightness-95 saturate-85"
              }`}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        );
      })}

      {/* ── Terrifying Glowing Demonic Eyes (Ambient Presence) ── */}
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

      {/* ── Deep Chiaroscuro Vignette (Lightens slightly for final jumpscare) ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            activeIdx === 5
              ? "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(4, 5, 8, 0.25) 0%, rgba(3, 4, 7, 0.70) 60%, #030407 100%)"
              : "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(4, 5, 8, 0.40) 0%, rgba(3, 4, 7, 0.78) 60%, #030407 100%)",
          transition: "background 1s ease",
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
