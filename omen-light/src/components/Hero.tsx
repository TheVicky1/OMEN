import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Video } from "lucide-react";
import heroCard1 from "../assets/hero-card-1.jpg";
import heroCard2 from "../assets/hero-card-2.jpg";
import heroCard3 from "../assets/hero-card-3.jpg";
import heroCard4 from "../assets/hero-card-4.jpg";

const cards = [
  { id: 1, src: heroCard2, alt: "Man laughing on couch with tablet", rotation: -9,   x: -44, y: 28,  scale: 0.87, zIndex: 1, bg: "#D6EAD3" },
  { id: 2, src: heroCard3, alt: "Friends at café on video call",     rotation:  6,   x:  32, y: -22, scale: 0.91, zIndex: 2, bg: "#FEF0C7" },
  { id: 3, src: heroCard4, alt: "Editorial portrait, sunlit window", rotation: -2.5, x: -12, y:  10, scale: 0.95, zIndex: 3, bg: "#EDE9FE" },
  { id: 4, src: heroCard1, alt: "Woman smiling at laptop",           rotation:  1.5, x:   6, y:  -6, scale: 1,    zIndex: 4, bg: "#D1FAE5" },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const cardY      = useTransform(scrollYProgress, [0, 1], [0,  -80]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0,  -4]);
  const leftY      = useTransform(scrollYProgress, [0, 1], [0, -25]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[92vh] flex items-center pt-32 pb-20 lg:pt-36 lg:pb-28"
    >
      <div className="section-container relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-8 items-center">

          {/* ── LEFT: Copy ──────────────────────────────── */}
          <motion.div style={{ y: leftY }} className="relative z-10 max-w-xl">
            {/* Eyebrow */}
            <div className="flex items-center gap-2.5 mb-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-display font-semibold tracking-[0.1em] uppercase text-navy/60 border border-navy/10 rounded-full px-3.5 py-1.5 bg-white/70 backdrop-blur-sm shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Browser-native video calls
              </span>
            </div>

            {/* Headline */}
            <h1 className="font-heading text-hero text-navy mb-6 tracking-tight">
              <span className="block leading-[1.06]">Your people.</span>
              <span className="block leading-[1.06]">
                One link <span className="text-coral">away.</span>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-subtitle text-slate-600 mb-9 max-w-lg leading-relaxed">
              Crystal-clear video calls with anyone. No downloads, no accounts, no friction. Just share a link.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 items-center">
              <a href="#cta" className="btn-primary group">
                <span>Start a Free Call</span>
                <ArrowRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </a>
              <a href="#features" className="btn-secondary group">
                <Video size={16} className="opacity-60 group-hover:opacity-100 transition-opacity" />
                <span>See how it works</span>
              </a>
            </div>
          </motion.div>

          {/* ── RIGHT: Editorial stacked card stack ─────── */}
          <motion.div
            className="relative flex justify-center lg:justify-end"
            style={{ y: cardY, rotate: cardRotate }}
          >
            <div
              className="relative w-[320px] h-[410px] sm:w-[380px] sm:h-[490px] lg:w-[440px] lg:h-[560px]"
              onMouseLeave={() => setHoveredCard(null)}
            >
              {cards.map((card) => {
                const isHovered = hoveredCard === card.id;
                return (
                  <motion.div
                    key={card.id}
                    initial={false}
                    animate={{
                      scale:   isHovered ? card.scale * 1.03 : card.scale,
                      rotate:  isHovered ? card.rotation * 0.5 : card.rotation,
                      x: card.x,
                      y: isHovered ? card.y - 10 : card.y,
                    }}
                    transition={{
                      duration: isHovered ? 0.25 : 0.45,
                      ease: [0.34, 1.56, 0.64, 1],
                    }}
                    className="absolute inset-0 editorial-card overflow-hidden cursor-pointer"
                    style={{ zIndex: isHovered ? 20 : card.zIndex }}
                    onMouseEnter={() => setHoveredCard(card.id)}
                  >
                    <div className="absolute inset-0" style={{ backgroundColor: card.bg }} />
                    <img
                      src={card.src}
                      alt={card.alt}
                      className="relative w-full h-full object-cover transition-transform duration-500 ease-out"
                      style={{ transform: isHovered ? "scale(1.04)" : "scale(1)" }}
                      loading={card.id === 4 ? "eager" : "lazy"}
                    />
                    {/* Vignette overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
                  </motion.div>
                );
              })}

              {/* Live badge */}
              <div
                className="absolute bottom-6 left-0 glass-card rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg"
                style={{ zIndex: 25 }}
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div>
                  <p className="text-xs font-bold text-navy leading-none mb-1">4 people connected</p>
                  <p className="text-[10px] text-slate-400 font-mono leading-none">omen.call/morning-sync</p>
                </div>
              </div>

              {/* Floating call quality badge */}
              <div
                className="absolute top-4 right-0 glass-card rounded-xl px-3.5 py-2 flex items-center gap-2 shadow-md"
                style={{ zIndex: 25 }}
              >
                <div className="flex gap-0.5 items-end">
                  {[3, 5, 4, 6].map((h, i) => (
                    <div
                      key={i}
                      className="w-1 rounded-full bg-coral"
                      style={{ height: `${h * 2}px` }}
                    />
                  ))}
                </div>
                <span className="text-[10px] font-bold text-navy">HD · Encrypted</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
