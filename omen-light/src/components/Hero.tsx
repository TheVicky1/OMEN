import { useRef } from "react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import heroCard1 from "../assets/hero-card-1.jpg";
import heroCard2 from "../assets/hero-card-2.jpg";
import heroCard3 from "../assets/hero-card-3.jpg";
import heroCard4 from "../assets/hero-card-4.jpg";

/* ── Stacked card data ─────────────────────────── */
const cards = [
  { id: 1, src: heroCard2, alt: "Man with headphones laughing on couch", rotation: -8, x: -40, y: 25, scale: 0.88, zIndex: 1, bg: "#D4E8D1" },
  { id: 2, src: heroCard3, alt: "Two friends at a café on a video call", rotation: 5, x: 30, y: -20, scale: 0.92, zIndex: 2, bg: "#FEF3C7" },
  { id: 3, src: heroCard4, alt: "Editorial portrait near sunlit window", rotation: -3, x: -15, y: 12, scale: 0.95, zIndex: 3, bg: "#F3E8FF" },
  { id: 4, src: heroCard1, alt: "Woman smiling at desk with laptop", rotation: 1.5, x: 5, y: -5, scale: 1, zIndex: 4, bg: "#ECFDF5" },
];

/* ── Line reveal animation ─────────────────────── */
const lineVariants = {
  hidden: { y: "110%", opacity: 0 },
  visible: (i: number) => ({
    y: "0%",
    opacity: 1,
    transition: {
      duration: 0.9,
      delay: 0.1 + i * 0.15,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, -4]);

  const headlineLines = ["Your people.", "One link away."];

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-24"
    >
      {/* Subtle background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-ivory via-cream/40 to-ivory pointer-events-none" />

      {/* Soft ambient glows */}
      <div
        className="absolute top-[20%] right-[15%] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(249,115,22,0.05) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)",
        }}
      />

      <div className="section-container relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-6 items-center">
          {/* ─── LEFT COLUMN: Copy ─── */}
          <div className="max-w-xl">
            {/* Headline with masked line reveal */}
            <h1 className="font-display text-hero text-navy mb-6">
              {headlineLines.map((line, i) => (
                <span key={i} className="block overflow-hidden">
                  <motion.span
                    className="block"
                    custom={i}
                    initial="hidden"
                    animate={isInView ? "visible" : "hidden"}
                    variants={lineVariants}
                  >
                    {i === 1 ? (
                      <>
                        One link{" "}
                        <span className="gradient-text">away.</span>
                      </>
                    ) : (
                      line
                    )}
                  </motion.span>
                </span>
              ))}
            </h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.5, ease: "easeOut" }}
              className="text-subtitle text-slate-500 mb-10 max-w-md"
            >
              Crystal-clear video calls with anyone. No downloads,
              no accounts, no friction. Just share a link.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.65, ease: "easeOut" }}
              className="flex flex-wrap gap-4"
            >
              <a href="#cta" className="btn-primary">
                Start a Free Call
              </a>
              <a href="#features" className="btn-secondary">
                Explore OMEN
              </a>
            </motion.div>

            {/* Trust line */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={isInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 1 }}
              className="mt-8 text-xs text-slate-400 tracking-wide"
            >
              No sign-up required · End-to-end encrypted · Works on any device
            </motion.p>
          </div>

          {/* ─── RIGHT COLUMN: Stacked Editorial Image Cards ─── */}
          <motion.div
            className="relative flex justify-center lg:justify-end"
            style={{ y: cardY, rotate: cardRotate }}
          >
            <div className="relative w-[320px] h-[420px] sm:w-[380px] sm:h-[500px] lg:w-[440px] lg:h-[560px]">
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  initial={{
                    opacity: 0,
                    scale: 0.85,
                    rotate: 0,
                    x: 0,
                    y: 30,
                  }}
                  animate={
                    isInView
                      ? {
                          opacity: 1,
                          scale: card.scale,
                          rotate: card.rotation,
                          x: card.x,
                          y: card.y,
                        }
                      : {}
                  }
                  transition={{
                    duration: 1,
                    delay: 0.2 + card.id * 0.12,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="absolute inset-0 editorial-card overflow-hidden"
                  style={{ zIndex: card.zIndex }}
                >
                  {/* Colored matte backer visible as 4px border */}
                  <div
                    className="absolute inset-0"
                    style={{ backgroundColor: card.bg }}
                  />
                  <img
                    src={card.src}
                    alt={card.alt}
                    className="relative w-full h-full object-cover"
                    loading={card.id === 4 ? "eager" : "lazy"}
                  />
                </motion.div>
              ))}

              {/* Floating badge on top card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={isInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.5, delay: 1.3 }}
                className="absolute bottom-6 left-2 bg-white/92 backdrop-blur-sm rounded-full px-4 py-2.5 flex items-center gap-2"
                style={{
                  zIndex: 10,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
                }}
              >
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-semibold text-navy">
                  4 people connected
                </span>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
