import { useEffect, useState } from "react";
import { Volume2, VolumeX, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./Logo";
import { isAmbienceOn, setAmbience } from "../hooks/audio";

const navLinks = [
  { href: "#experience", label: "Experience" },
  { href: "#incidents", label: "Archive" },
  { href: "#encounters", label: "Encounters" },
  { href: "#safety", label: "Safety" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [sound, setSound] = useState(isAmbienceOn());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleSound = () => {
    const next = !sound;
    if (setAmbience(next)) setSound(next);
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <nav
        aria-label="Primary"
        className={`relative flex w-full max-w-[1140px] items-center justify-between rounded-full px-4 py-2 sm:px-6 sm:py-2.5 transition-all duration-500 ${
          scrolled
            ? "border border-white/[0.08] bg-[#09090d]/85 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md"
            : "border border-white/[0.04] bg-[#09090d]/50 backdrop-blur-sm"
        }`}
      >
        {/* LEFT: OMEN Brand Logo */}
        <div className="flex items-center shrink-0">
          <a
            href="#top"
            aria-label="OMEN home"
            className="group flex items-center transition-opacity hover:opacity-90"
          >
            <Logo height={20} />
          </a>
        </div>

        {/* CENTER: Mathematically Centered Primary Navigation Links */}
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center justify-center">
          <ul className="flex items-center gap-7 lg:gap-8">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="group relative py-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-bone-dim transition-colors duration-200 hover:text-bone"
                >
                  <span>{link.label}</span>
                  {/* Subtle supernatural crimson underline on hover */}
                  <span className="absolute inset-x-0 bottom-0 h-[1.5px] scale-x-0 bg-blood-glow transition-transform duration-300 ease-out group-hover:scale-x-100 shadow-[0_0_8px_#ff3050]" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* RIGHT: Replay Intro, Sound Control & Primary Call-To-Action Button */}
        <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
          {/* Replay Cinematic Intro button */}
          {onReplayIntro && (
            <button
              onClick={onReplayIntro}
              aria-label="Replay cinematic prologue"
              title="Replay Cinematic Prologue"
              className="relative hidden xs:flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-bone-dim transition-all duration-200 hover:border-blood-glow/40 hover:bg-blood/10 hover:text-bone"
            >
              <span className="font-mono text-[10px] tracking-tighter text-blood-glow">▶</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? "Mute ambient audio" : "Enable ambient audio"}
            title={sound ? "Ambient Audio: Active" : "Ambient Audio: Muted"}
            className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-bone-dim transition-all duration-200 hover:border-blood-glow/40 hover:bg-blood/10 hover:text-bone"
          >
            {sound ? (
              <Volume2 size={14} className="text-blood-glow" />
            ) : (
              <VolumeX size={14} className="opacity-70" />
            )}
            {sound && (
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-blood-glow animate-pulse" />
            )}
          </button>

          {/* Primary CTA (Visible on tablet/desktop, available in drawer on mobile) */}
          <a
            href="#join"
            className="hidden sm:inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-bone px-4 sm:px-5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-void transition-all duration-300 hover:bg-white hover:shadow-[0_0_24px_rgba(255,48,80,0.45)]"
          >
            Get early access
          </a>

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-bone-dim transition hover:text-bone md:hidden"
          >
            {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
          </button>
        </div>

        {/* Responsive Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-0 top-full mt-2 overflow-hidden rounded-2xl border border-white/10 bg-[#09090d]/95 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.9)] backdrop-blur-xl md:hidden"
            >
              <ul className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block font-mono text-xs uppercase tracking-[0.2em] text-bone-dim transition hover:text-blood-glow"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-white/10 flex flex-col gap-3">
                {onReplayIntro && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onReplayIntro();
                    }}
                    className="flex h-9 w-full items-center justify-center gap-2 rounded-full border border-blood-glow/30 bg-blood/10 font-mono text-[11px] uppercase tracking-widest text-blood-glow transition hover:bg-blood/25"
                  >
                    <span>▶</span> Replay Cinematic Intro
                  </button>
                )}
                <a
                  href="#join"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex h-10 w-full items-center justify-center rounded-full bg-bone font-mono text-xs font-bold uppercase tracking-widest text-void"
                >
                  Get early access
                </a>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-[11px] text-bone-mute uppercase tracking-widest">
                    Ambient Audio
                  </span>
                  <button
                    onClick={toggleSound}
                    className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 font-mono text-[11px] text-bone"
                  >
                    {sound ? <Volume2 size={13} className="text-blood-glow" /> : <VolumeX size={13} />}
                    <span>{sound ? "ON" : "OFF"}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </motion.header>
  );
}
