import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Video } from "lucide-react";
import heroCard1 from "../assets/hero-card-1.jpg";
import heroCard2 from "../assets/hero-card-2.jpg";
import heroCard3 from "../assets/hero-card-3.jpg";
import heroCard4 from "../assets/hero-card-4.jpg";

const cards = [
  { id: 1, src: heroCard1, alt: "Woman smiling at laptop",           bg: "#D1FAE5" },
  { id: 2, src: heroCard4, alt: "Editorial portrait, sunlit window", bg: "#EDE9FE" },
  { id: 3, src: heroCard3, alt: "Friends at café on video call",     bg: "#FEF0C7" },
  { id: 4, src: heroCard2, alt: "Man laughing on couch with tablet", bg: "#D6EAD3" },
];

// Stack positions from back (0) to front (3)
const stackSlots = [
  { rotation: -7, x: -32, y:  18, scale: 0.88, zIndex: 1 },
  { rotation:  5, x:  22, y: -16, scale: 0.92, zIndex: 2 },
  { rotation: -2, x:  -8, y:   8, scale: 0.96, zIndex: 3 },
  { rotation:  1, x:   4, y:  -4, scale: 1,    zIndex: 4 },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  useEffect(() => {
    if (shouldReduceMotion || hoveredCard !== null) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % cards.length);
    }, 2100);
    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, hoveredCard]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const cardY      = useTransform(scrollYProgress, [0, 1], [0,  -60]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0,  -3]);
  const leftY      = useTransform(scrollYProgress, [0, 1], [0, -20]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center pt-20 pb-12 lg:pt-24 lg:pb-14"
    >
      <div className="section-container relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-8 items-center">

          {/* ── LEFT: Copy ──────────────────────────────── */}
          <motion.div style={{ y: leftY }} className="relative z-10 max-w-xl">
            {/* Headline */}
            <h1 className="font-heading text-hero text-navy mb-4 tracking-tight">
              <span className="block leading-[1.06]">Your people.</span>
              <span className="block leading-[1.06]">
                One link <span className="text-coral">away.</span>
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-subtitle text-slate-600 mb-7 max-w-lg leading-relaxed">
              Crystal-clear video calls with anyone. No downloads, no accounts, no friction. Just share a link.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3.5 items-center">
              <a href="#cta" className="btn-primary group">
                <span>Start a Free Call</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </a>
              <a href="#features" className="btn-secondary group">
                <Video size={15} className="opacity-60 group-hover:opacity-100 transition-opacity" />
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
              className="relative w-[270px] h-[350px] sm:w-[320px] sm:h-[415px] lg:w-[380px] lg:h-[490px]"
              onMouseLeave={() => setHoveredCard(null)}
            >
              {cards.map((card, idx) => {
                // Map each card to its current slot in the stack (3 = front, 0 = back)
                const slotIndex = (cards.length - 1 - ((idx - activeIndex + cards.length) % cards.length));
                const slot = stackSlots[slotIndex];
                const isHovered = hoveredCard === card.id;
                const isFront = slotIndex === cards.length - 1;
                return (
                  <motion.div
                    key={card.id}
                    initial={false}
                    animate={{
                      scale:   isHovered ? slot.scale * 1.03 : slot.scale,
                      rotate:  isHovered ? slot.rotation * 0.5 : slot.rotation,
                      x: slot.x,
                      y: isHovered ? slot.y - 10 : slot.y,
                    }}
                    transition={{
                      duration: isHovered ? 0.2 : 0.45,
                      ease: [0.34, 1.56, 0.64, 1],
                    }}
                    className="absolute inset-0 editorial-card overflow-hidden cursor-pointer"
                    style={{ zIndex: isHovered ? 20 : slot.zIndex }}
                    onMouseEnter={() => setHoveredCard(card.id)}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <div className="absolute inset-0" style={{ backgroundColor: card.bg }} />
                    <img
                      src={card.src}
                      alt={card.alt}
                      className="relative w-full h-full object-cover transition-transform duration-500 ease-out"
                      style={{ transform: isHovered ? "scale(1.04)" : "scale(1)" }}
                      loading={isFront ? "eager" : "lazy"}
                    />
                    {/* Vignette overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none" />
                  </motion.div>
                );
              })}

              {/* Live badge */}
              <div
                className="absolute bottom-4 left-0 glass-card rounded-xl px-3 py-2 flex items-center gap-2.5 shadow-md"
                style={{ zIndex: 25 }}
              >
                <div className="w-7 h-7 rounded-full bg-emerald-500/15 flex items-center justify-center shrink-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-navy leading-none mb-0.5">4 people connected</p>
                  <p className="text-[9px] text-slate-400 font-mono leading-none">omen.call/morning-sync</p>
                </div>
              </div>

              {/* Floating call quality badge */}
              <div
                className="absolute top-3 right-0 glass-card rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-sm"
                style={{ zIndex: 25 }}
              >
                <div className="flex gap-0.5 items-end">
                  {[3, 5, 4, 6].map((h, i) => (
                    <div
                      key={i}
                      className="w-0.5 rounded-full bg-coral"
                      style={{ height: `${h * 1.8}px` }}
                    />
                  ))}
                </div>
                <span className="text-[9px] font-bold text-navy">HD · Encrypted</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
