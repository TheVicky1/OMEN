import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

export default function FinalCTA() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} id="cta" className="py-24 md:py-36 bg-ivory overflow-hidden">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          {/* Big background card */}
          <div className="relative bg-navy rounded-3xl overflow-hidden px-8 py-20 md:py-28 text-center">
            {/* Decorative radial glows */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
              style={{
                background: "radial-gradient(ellipse, rgba(249,115,22,0.18) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute bottom-0 right-0 w-[400px] h-[400px] pointer-events-none"
              style={{
                background: "radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)",
              }}
            />

            {/* Dot grid */}
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{
                backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "32px 32px",
              }}
            />

            {/* Content */}
            <div className="relative z-10 max-w-2xl mx-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-4 py-2 mb-8"
              >
                <Sparkles size={14} className="text-coral" />
                <span className="text-xs font-medium text-white/80 tracking-wide">
                  Free forever · No credit card
                </span>
              </motion.div>

              <h2 className="font-display font-bold text-white mb-5" style={{ fontSize: "clamp(2.25rem, 5vw, 4rem)", lineHeight: 1.08, letterSpacing: "-0.025em" }}>
                Ready to connect?
              </h2>
              <p className="text-white/60 text-lg mb-10 max-w-md mx-auto leading-relaxed">
                Start a free video call in seconds. No sign-up, no download.
                Just pure, clear connection.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.a
                  href="#"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2.5 bg-coral text-white font-display font-bold text-base px-10 py-4 rounded-full"
                  style={{ boxShadow: "0 4px 24px rgba(249,115,22,0.4)" }}
                >
                  Start a Free Call
                  <ArrowRight size={18} />
                </motion.a>
                <a
                  href="#features"
                  className="text-white/50 hover:text-white/80 font-medium text-sm transition-colors"
                >
                  See all features →
                </a>
              </div>

              <p className="mt-8 text-white/30 text-xs tracking-wide">
                Works on Chrome, Firefox, Safari, Edge · Any device
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
