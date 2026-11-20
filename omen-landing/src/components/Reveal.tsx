import { motion } from "framer-motion";
import type { ReactNode } from "react";

type Props = { children: ReactNode; delay?: number; y?: number; className?: string };

/** Scroll-triggered fade/rise with a long expo-out tail. */
export function Reveal({ children, delay = 0, y = 28, className }: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  sub,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto mb-10 max-w-3xl flex flex-col items-center justify-center text-center ${className}`}>
      <Reveal className="w-full flex justify-center text-center">
        <div className="mb-3.5 inline-flex items-center justify-center gap-2 text-center mx-auto">
          <span className="h-px w-6 bg-[#8F1D2C]/60" />
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-[#B6AAA3]">
            {eyebrow}
          </span>
          <span className="h-px w-6 bg-[#8F1D2C]/60" />
        </div>
      </Reveal>
      <Reveal delay={0.08} className="w-full flex justify-center text-center">
        <h2 className="w-full text-center leading-[1.0] tracking-tight">
          <span className="block text-center font-cormorant font-normal text-[#E8DFD4] text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] [&_.horror]:font-horror-display [&_.horror]:text-[#B52B3C] [&_.horror]:drop-shadow-[0_0_25px_rgba(181,43,60,0.5)] [&_span.italic]:font-horror-display [&_span.italic]:text-[#B52B3C] [&_span.italic]:not-italic [&_span.italic]:drop-shadow-[0_0_25px_rgba(181,43,60,0.5)] [&_span.italic]:tracking-normal">
            {title}
          </span>
        </h2>
      </Reveal>
      {sub && (
        <Reveal delay={0.16} className="w-full flex justify-center text-center">
          <p className="mx-auto mt-4 max-w-xl text-center font-sans text-sm md:text-base leading-relaxed text-[#B6AAA3]">
            {sub}
          </p>
        </Reveal>
      )}
    </div>
  );
}
