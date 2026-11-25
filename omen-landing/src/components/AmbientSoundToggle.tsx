import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isAmbienceOn, setAmbience, playSound } from "../hooks/audio";

export function AmbientSoundToggle({ className = "" }: { className?: string }) {
  const [sound, setSound] = useState(isAmbienceOn());

  useEffect(() => {
    const sync = () => setSound(isAmbienceOn());
    sync();
    window.addEventListener("omen-sound-change", sync);
    return () => window.removeEventListener("omen-sound-change", sync);
  }, []);

  const toggleSound = () => {
    playSound("metal", 0.85);
    const next = !sound;
    if (setAmbience(next)) {
      setSound(next);
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      data-sound="metal"
      aria-pressed={sound}
      aria-label={sound ? "Mute ambient audio" : "Enable ambient audio"}
      title={sound ? "Ambient Audio: Active" : "Ambient Audio: Muted"}
      className={`fixed top-6 right-6 sm:top-8 sm:right-10 md:right-14 z-50 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-white/10 bg-[#09090d]/70 text-bone-dim backdrop-blur-md transition-all duration-300 hover:border-blood-glow/50 hover:bg-blood/15 hover:text-bone hover:scale-105 active:scale-95 shadow-[0_4px_24px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blood-glow ${className}`}
    >
      {sound ? (
        <Volume2 size={16} className="text-blood-glow" />
      ) : (
        <VolumeX size={16} className="opacity-70 text-bone-mute" />
      )}
      {sound && (
        <span
          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-blood-glow shadow-[0_0_8px_#ff122f] animate-pulse"
          aria-hidden="true"
        />
      )}
    </button>
  );
}
