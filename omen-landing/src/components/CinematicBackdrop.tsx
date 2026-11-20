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
    alt: "Midnight room with terrifying female spirit looming over desk",
    targetSection: "top",
  },
  {
    id: "simulator",
    src: "/backgrounds/omen-bg-2-simulator.jpg",
    alt: "Dimly lit room with ghostly girl prominently watching from shadows",
    targetSection: "experience",
  },
  {
    id: "archive",
    src: "/backgrounds/omen-bg-3-archive.jpg",
    alt: "Horrifying blood-soaked floorboards with dragged claw marks",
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
    alt: "Corrupted CCTV surveillance chamber with demonic presence",
    targetSection: "terminal",
  },
  {
    id: "final",
    src: "/backgrounds/omen-bg-6-blackout.jpg",
    alt: "Pitch-black corridor with terrifying jumpscare entity lunging forward",
    targetSection: "join",
  },
];

export function CinematicBackdrop() {
  const [scrollFraction, setScrollFraction] = useState(0);
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [eyeGlow, setEyeGlow] = useState(0.2);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const currentY = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const fraction = Math.min(1, Math.max(0, currentY / (docHeight || 1)));

          setScrollY(currentY);
          setScrollFraction(fraction);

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

    // Occasional breathing / sinister pulse of the entity's glowing eyes in darkness
    const eyeInterval = setInterval(() => {
      setEyeGlow(0.18 + Math.random() * 0.58);
    }, 4000);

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
      {/* ── Scrollable Parallax Container (Moves smoothly upwards as user scrolls) ── */}
      <div
        className="absolute -top-[6vh] left-0 right-0 h-[116vh] w-full"
        style={{
          transform: `translate3d(0, ${-scrollY * 0.12}px, 0)`,
          willChange: "transform",
        }}
      >
        {/* ── Sequential Storytelling Environments ── */}
        {STORY_SCENES.map((scene, i) => {
          // Relative progress of this scene to the current scroll fraction
          const sceneProg = scrollFraction * (STORY_SCENES.length - 1) - i;
          // Scene scrolls upwards by up to 130px as user scrolls through it
          const verticalOffset = -sceneProg * 120;
          // Final jumpscare scene (i === 5) has high intensity (0.85 opacity) for dramatic jumpscare impact
          const isJumpscare = i === 5;
          const sceneOpacity = activeIdx === i ? (isJumpscare ? 0.85 : 0.72) : 0;

          return (
            <div
              key={scene.id}
              className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
              style={{
                opacity: sceneOpacity,
                transform: `translate3d(0, ${verticalOffset}px, 0) scale(${
                  activeIdx === i ? (isJumpscare ? 1.05 : 1.03) : 1.0
                })`,
                transition: "opacity 1.1s ease-in-out, transform 0.25s ease-out",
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

        {/* ── Terrifying Sinister Entity Presence (Glowing Demonic Eyes) ── */}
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
      </div>

      {/* ── Deep Chiaroscuro Atmospheric Vignette ── */}
      <div
        className="absolute inset-0"
        style={{
          background:
            activeIdx === 5
              ? "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(4, 5, 8, 0.28) 0%, rgba(3, 4, 7, 0.72) 60%, #030407 100%)"
              : "radial-gradient(ellipse 70% 60% at 50% 48%, rgba(4, 5, 8, 0.42) 0%, rgba(3, 4, 7, 0.78) 60%, #030407 100%)",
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
