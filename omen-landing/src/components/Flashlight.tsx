import { useEffect, useRef } from "react";

// Bloody handprint SVG
function Handprint({ className = "", opacity = 0.85 }: { className?: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden style={{ opacity }}>
      <path
        d="M48 68 C40 68 28 72 26 84 C24 96 32 114 50 116 C68 116 78 102 78 88 C78 76 68 68 56 68 Z"
        fill="#ff3050"
      />
      {/* Thumb */}
      <path d="M26 82 C16 76 10 82 14 90 C18 96 28 92 28 84 Z" fill="#ff3050" />
      {/* Index */}
      <path d="M34 68 C30 50 32 30 38 28 C44 26 44 46 44 68 Z" fill="#ff3050" />
      {/* Middle */}
      <path d="M46 66 C44 42 46 16 52 14 C58 12 60 40 58 66 Z" fill="#ff3050" />
      {/* Ring */}
      <path d="M60 68 C62 48 64 26 70 26 C76 26 74 50 70 70 Z" fill="#ff3050" />
      {/* Pinky */}
      <path d="M72 74 C78 60 82 46 88 48 C92 50 88 68 80 80 Z" fill="#ff3050" />
      {/* Drip trails */}
      <path d="M38 112 Q38 135 37 148 Q37 155 36 158" stroke="#ff3050" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.9" />
      <path d="M54 116 Q54 140 55 165 Q55 174 54 178" stroke="#ff3050" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.9" />
    </svg>
  );
}

// Claw scratches SVG
function ClawScratches({ className = "", opacity = 0.8 }: { className?: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 140 100" className={className} aria-hidden style={{ opacity }}>
      <path d="M15 10 C35 35 60 70 85 92" stroke="#ff3050" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M35 8 C55 32 85 68 108 90" stroke="#ff3050" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M55 12 C75 38 108 72 128 94" stroke="#ff3050" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

// Warning Sign Card
function WarningSign({
  title,
  subtitle,
  code,
  badge = "CRITICAL",
  color = "#ff3050",
}: {
  title: string;
  subtitle: string;
  code: string;
  badge?: string;
  color?: string;
}) {
  return (
    <div
      className="rounded-lg border-2 p-3 font-mono shadow-[0_0_24px_rgba(255,48,80,0.45)] backdrop-blur-md"
      style={{
        borderColor: color,
        backgroundColor: "rgba(10, 8, 14, 0.88)",
        color: color,
        maxWidth: 320,
      }}
    >
      <div className="flex items-center justify-between border-b pb-1.5 text-[9px] uppercase tracking-widest" style={{ borderColor: `${color}40` }}>
        <span className="flex items-center gap-1.5 font-bold">
          <span className="inline-block h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: color }} />
          ⚠ {badge}
        </span>
        <span className="opacity-75">{code}</span>
      </div>
      <div className="mt-2 text-xs font-black uppercase tracking-wider text-bone">{title}</div>
      <div className="mt-1 font-sans text-[11px] leading-tight text-bone-dim">{subtitle}</div>
    </div>
  );
}

/**
 * Flashlight component: follows mouse pointer with a directional torch beam,
 * revealing realistic visceral warning signs, bloody handprints, occult scratches,
 * and classified quarantine stamps.
 */
export function Flashlight() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const el = root.current;
    if (!el) return;
    let raf = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight * 0.4;
    let cx = x;
    let cy = y;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    const tick = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      el.style.setProperty("--fx", `${cx}px`);
      el.style.setProperty("--fy", `${cy}px`);
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  const mask = "radial-gradient(circle 280px at var(--fx) var(--fy), #000 0%, rgba(0,0,0,0.7) 60%, transparent 100%)";

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45] hidden [@media(pointer:fine)]:block"
      style={{ ["--fx" as string]: "50vw", ["--fy" as string]: "40vh" }}
    >
      {/* Ambient shadow gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 460px at var(--fx) var(--fy), rgba(8,8,13,0) 0%, rgba(8,8,13,0.3) 50%, rgba(8,8,13,0.75) 100%)",
        }}
      />

      {/* Hidden warnings and evidence revealed only where the flashlight shines */}
      <div className="absolute inset-0" style={{ WebkitMaskImage: mask, maskImage: mask }}>
        {/* Warning Sign 1 (Top Left) */}
        <div className="absolute left-[7%] top-[14%] -rotate-3">
          <WarningSign
            badge="PARANORMAL ANOMALY"
            code="CODE_666_ACTIVE"
            title="ROOM_404 BIO-BREACH"
            subtitle="Unauthorized entity detected in video matrix. Immediate evacuation advised."
          />
        </div>

        {/* Bloody Handprint 1 */}
        <div className="absolute left-[26%] top-[24%] rotate-12">
          <Handprint className="h-32 w-28" />
        </div>

        {/* Handwritten terror (center top) */}
        <div className="absolute left-[38%] top-[12%] rotate-2 font-hand text-5xl font-bold text-blood-glow drop-shadow-[0_0_12px_rgba(255,48,80,0.8)]">
          IT IS STANDING RIGHT BEHIND YOU
        </div>

        {/* Warning Sign 2 (Top Right) */}
        <div className="absolute right-[8%] top-[18%] rotate-3">
          <WarningSign
            badge="QUARANTINE NOTICE"
            code="DOC_ID: 994-X"
            title="DO NOT DISCONNECT CALL"
            subtitle="Severing WebRTC connection will trap entity in local host hardware."
            color="#ffd23a"
          />
        </div>

        {/* Claw scratches (mid left) */}
        <div className="absolute left-[4%] top-[45%] -rotate-12">
          <ClawScratches className="h-28 w-36" />
        </div>

        {/* Large Stamp (Center Left) */}
        <div className="absolute left-[16%] top-[54%] -rotate-6">
          <span className="stamp !border-[#ff3050] !text-2xl !text-[#ff3050]">
            EVIDENCE EXHIBIT // CONTAMINATED
          </span>
        </div>

        {/* Handwritten scrawl (center) */}
        <div className="absolute left-[42%] top-[48%] -rotate-3 font-hand text-6xl text-blood-glow drop-shadow-[0_0_16px_rgba(255,48,80,0.9)]">
          DON'T BLINK DON'T BLINK DON'T BLINK
        </div>

        {/* Tally marks (center right) */}
        <div className="absolute left-[68%] top-[46%] rotate-2 font-type text-2xl tracking-widest text-[#ff3050]">
          卌 卌 卌 卌 卌 卌 |||| (SESSIONS LOST)
        </div>

        {/* Warning Sign 3 (Bottom Left) */}
        <div className="absolute bottom-[16%] left-[9%] rotate-2">
          <WarningSign
            badge="BIOMETRIC INTERFERENCE"
            code="WEBRTC_FEED_01"
            title="TARGET HARSHITA MARKED"
            subtitle="Auditory hallucinations and visual distortion confirmed on local client."
          />
        </div>

        {/* Bloody Handprint 2 */}
        <div className="absolute bottom-[20%] right-[22%] -rotate-15">
          <Handprint className="h-36 w-32" />
        </div>

        {/* Handwritten terror (Bottom Right) */}
        <div className="absolute bottom-[14%] right-[8%] rotate-1 font-hand text-5xl text-blood-glow drop-shadow-[0_0_15px_rgba(255,48,80,0.8)]">
          I CAN HEAR YOUR HEARTBEAT
        </div>

        {/* Final stamp (bottom center) */}
        <div className="absolute bottom-[8%] left-[40%] -rotate-2">
          <span className="stamp !border-[#ffd23a] !text-lg !text-[#ffd23a]">
            DECLASSIFIED // KIROWEEN 2026 ARCHIVE
          </span>
        </div>
      </div>
    </div>
  );
}
