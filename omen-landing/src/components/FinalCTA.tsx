import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Logo } from "./Logo";
import { Reveal } from "./Reveal";
import { RealisticCobwebs } from "./RealisticCobwebs";

export function FinalCTA() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  // Frontend-only for now: no backend is wired, nothing is sent or stored.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (/^\S+@\S+\.\S+$/.test(email)) setDone(true);
  };

  return (
    <section id="join" className="relative scroll-mt-24 overflow-hidden py-32 md:py-44">
      <RealisticCobwebs position="top-left" opacity={0.65} />
      <RealisticCobwebs position="top-right" opacity={0.65} />

      <motion.div
        aria-hidden
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[700px] w-[900px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(211,18,47,0.25),transparent_65%)]"
      />

      <div className="container-x relative text-center">
        <div className="mb-4 flex items-center justify-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.25em] text-blood-glow">
            CHAPTER VII // THE FINAL ESCAPE
          </span>
        </div>

        <Reveal>
          <p className="eyebrow mb-4">The Barred Iron Gates</p>
        </Reveal>

        <Reveal delay={0.08}>
          <h2 className="display text-5xl sm:text-6xl md:text-8xl">
            Someone else is <span className="italic text-blood-glow">in the call.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-xl text-base text-bone-dim md:text-lg">
            Claim your key before the heavy gates seal shut. Be the first to host a haunted OMEN call for your friends.
          </p>
        </Reveal>

        <Reveal delay={0.22}>
          <form
            onSubmit={submit}
            className="mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row"
          >
            {done ? (
              <div
                className="glass flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm text-live border border-live/30"
                role="status"
              >
                <Check size={16} /> You have claimed your key. The exit is open.
              </div>
            ) : (
              <>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@friendgroup.com"
                  aria-label="Email address"
                  className="glass w-full rounded-full px-6 py-3.5 text-sm text-bone placeholder:text-bone-mute focus:border-blood-glow/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="btn-primary justify-center whitespace-nowrap"
                >
                  Escape <ArrowRight size={16} />
                </button>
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
    <footer className="border-t border-white/[0.08] bg-[#030305] py-12 relative z-20">
      <div className="container-x flex flex-col items-center justify-between gap-4 text-sm text-bone-mute md:flex-row">
        <Logo size={20} />
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-bone-dim/70">
          Kiroween 2026 · The Haunted Palace Cinematic Engine
        </p>
        <p className="font-mono text-xs text-bone-dim">© 2026 OMEN</p>
      </div>
    </footer>
  );
}
