import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight } from "lucide-react";

const EASE_SMOOTH = [0.16, 1, 0.3, 1] as const;

export default function FinalCTA() {
  const ref      = useRef<HTMLElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section ref={ref} id="cta" className="py-24 md:py-32 overflow-hidden relative">
      <div className="section-container relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: EASE_SMOOTH }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Eyebrow */}
          <span className="eyebrow mb-4 block">Get Started</span>

          {/* Heading */}
          <h2 className="font-heading text-section text-navy mb-5 tracking-[-0.025em]">
            Ready to talk? <span className="text-coral">Start in seconds.</span>
          </h2>

          {/* Subtitle */}
          <p className="text-slate-600 max-w-xl mx-auto text-lg md:text-xl leading-relaxed mb-9">
            No downloads, no accounts, no credit cards. Start a free video call with anyone directly in your browser.
          </p>

          {/* Single clean primary button */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <motion.a
              href="#"
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="btn-primary group"
            >
              <span>Start a Free Call</span>
              <ArrowRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </motion.a>
          </div>

          {/* Minimal reassurance */}
          <p className="mt-6 text-xs md:text-sm text-slate-500 tracking-wide font-medium">
            Compatible with modern Chromium, Safari, Firefox, and Edge.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
