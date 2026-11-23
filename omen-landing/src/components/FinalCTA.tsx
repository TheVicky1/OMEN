import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Logo } from "./Logo";
import { Reveal } from "./Reveal";
import { CinematicBloodGlassButton } from "./CinematicBloodGlassButton";

export function FinalCTA() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  // Frontend-only for now: no backend is wired, nothing is sent or stored.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (/^\S+@\S+\.\S+$/.test(email)) setDone(true);
  };

  return (
    <section id="join" className="relative scroll-mt-24 overflow-hidden py-18 md:py-24">
      <motion.div
        aria-hidden
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(211,18,47,0.28),transparent_65%)]"
      />
      <div className="container-x relative text-center flex flex-col items-center justify-center">
        <Reveal className="w-full flex justify-center text-center">
          <div className="mb-3.5 inline-flex items-center justify-center gap-2 text-center mx-auto">
            <span className="h-px w-6 bg-[#8F1D2C]/60" />
            <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#B6AAA3]">
              Early access
            </span>
            <span className="h-px w-6 bg-[#8F1D2C]/60" />
          </div>
        </Reveal>
        <Reveal delay={0.08} className="w-full flex justify-center text-center">
          <h2 className="w-full text-center leading-[0.98] tracking-tight">
            <span className="block text-center font-cormorant font-normal text-[#E8DFD4] text-4xl sm:text-6xl md:text-7xl">
              Someone else is
            </span>
            <span className="block text-center font-horror-display text-[#B52B3C] text-5xl sm:text-7xl md:text-8xl drop-shadow-[0_0_35px_rgba(181,43,60,0.5)]">
              in the call.
            </span>
          </h2>
        </Reveal>
        <Reveal delay={0.16}>
          <form onSubmit={submit} className="mx-auto mt-12 flex max-w-md flex-col gap-3 sm:flex-row">
            {done ? (
              <div className="glass flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm text-live" role="status">
                <Check size={16} /> You're on the list. (Demo only: no data was sent.)
              </div>
            ) : (
              <>
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@friendgroup.com" aria-label="Email address"
                  className="glass w-full rounded-full px-6 py-3.5 text-sm text-bone placeholder:text-bone-mute focus:border-bone/40 focus:outline-none"
                />
                <CinematicBloodGlassButton type="submit" text="Join" className="justify-center whitespace-nowrap" />
              </>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-10">
      <div className="container-x flex flex-col items-center justify-between gap-4 text-sm text-bone-mute md:flex-row">
        <Logo size={18} />
        <p className="font-mono text-[11px] uppercase tracking-[0.18em]">Made for Kiroween 2026 · Entirely fictional entity</p>
        <p>© 2026 OMEN</p>
      </div>
    </footer>
  );
}
