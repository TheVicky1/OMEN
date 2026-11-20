import { useEffect, useState } from "react";

const PALACE_ROOMS = [
  { id: "top", name: "CH. I: THE GRAND FOYER", depth: "0M", desc: "ENTRY // PRESENCE DETECTED" },
  { id: "simulator", name: "CH. II: THE WHISPERING CORRIDOR", depth: "12M", desc: "THE WARDROBE WITCH" },
  { id: "archive", name: "CH. III: THE CURSED PORTRAIT GALLERY", depth: "28M", desc: "THE CHUDAIL OF 1892" },
  { id: "encounters", name: "CH. IV: THE BLEEDING NURSERY", depth: "44M", desc: "POSSESSED RELICS" },
  { id: "terminal", name: "CH. V: THE OCCULT CRYPT", depth: "65M", desc: "DIRECTOR'S ALTAR" },
  { id: "safety", name: "CH. VI: THE CONSECRATED SANCTUARY", depth: "78M", desc: "WARDS & KILL SWITCHES" },
  { id: "final-cta", name: "CH. VII: THE BARRED EXIT", depth: "92M", desc: "ESCAPE OR ENTER" },
];

export function PalaceHUD() {
  const [currentRoom, setCurrentRoom] = useState(PALACE_ROOMS[0]);

  useEffect(() => {
    let ticking = false;

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = Math.min(1, Math.max(0, window.scrollY / (totalHeight || 1)));

          const index = Math.min(
            PALACE_ROOMS.length - 1,
            Math.floor(progress * PALACE_ROOMS.length)
          );
          setCurrentRoom(PALACE_ROOMS[index]);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed top-20 right-6 z-[45] hidden flex-col items-end gap-1 font-mono text-[10px] uppercase tracking-[0.2em] md:flex"
    >
      <div className="flex items-center gap-2 rounded-full border border-blood-glow/20 bg-void/70 px-3 py-1 backdrop-blur-md">
        <span className="rec-dot h-1.5 w-1.5 rounded-full bg-blood-glow" />
        <span className="text-bone-mute">{currentRoom.name}</span>
        <span className="text-blood-glow">[{currentRoom.depth}]</span>
      </div>
      <div className="text-[9px] text-bone-dim/60 tracking-[0.25em]">
        {currentRoom.desc}
      </div>
    </div>
  );
}
