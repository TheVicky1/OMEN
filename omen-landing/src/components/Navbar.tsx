import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import { Logo } from "./Logo";
import { isAmbienceOn, setAmbience } from "../hooks/audio";

const links = [
  { href: "#experience", label: "Experience" },
  { href: "#incidents", label: "Archive" },
  { href: "#scanner", label: "Scan" },
  { href: "#stages", label: "Possession" },
  { href: "#encounters", label: "Encounters" },
  { href: "#safety", label: "Safety" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [sound, setSound] = useState(isAmbienceOn());

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const toggle = () => {
    const next = !sound;
    if (setAmbience(next)) setSound(next);
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4"
    >
      <nav
        aria-label="Primary"
        className={`flex w-full max-w-[1080px] items-center justify-between rounded-full px-5 py-2.5 transition-all duration-500 ${
          scrolled ? "glass shadow-[0_20px_60px_-20px_rgba(0,0,0,0.9)]" : "border border-transparent"
        }`}
      >
        <a href="#top" aria-label="OMEN home">
          <Logo />
        </a>
        <ul className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="font-omen text-[11px] uppercase tracking-[0.16em] text-bone-dim transition hover:text-bone">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-pressed={sound}
            aria-label={sound ? "Turn ambient sound off" : "Turn ambient sound on"}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-bone-dim transition hover:text-bone"
          >
            {sound ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          <a href="#join" className="btn-primary !px-4 !py-2 text-[13px]">
            Get early access
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
