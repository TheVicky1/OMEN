import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { playSound } from "../hooks/audio";

interface DripConfig {
  xRatio: number;
  dripPeriod: number;  // ms per droplet cycle (scaled at 1.11x frequency)
  dripOffset: number;  // ms offset
  maxDropLength: number;
  beadRadius: number;
}

const DRIP_SITES: DripConfig[] = [
  {
    xRatio: 0.20,
    dripPeriod: 7748, // 1.11x frequency
    dripOffset: 1351,
    maxDropLength: 22,
    beadRadius: 2.3,
  },
  {
    xRatio: 0.43,
    dripPeriod: 11171, // 1.11x frequency
    dripOffset: 5586,
    maxDropLength: 26,
    beadRadius: 2.8,
  },
  {
    xRatio: 0.68,
    dripPeriod: 8829, // 1.11x frequency
    dripOffset: 3423,
    maxDropLength: 20,
    beadRadius: 2.2,
  },
  {
    xRatio: 0.86,
    dripPeriod: 13153, // 1.11x frequency
    dripOffset: 8018,
    maxDropLength: 24,
    beadRadius: 2.5,
  },
];

interface CinematicBloodButtonProps {
  href?: string;
  type?: "button" | "submit" | "reset";
  text?: string;
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLElement>) => void;
}

export function CinematicBloodGlassButton({
  href = "#join",
  type,
  text = "ENTER THE REALM",
  className = "",
  onClick,
}: CinematicBloodButtonProps) {
  const buttonRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let btnHeight = 0;
    let dpr = 1;
    const extraBottom = 34;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Resizes the canvas buffer only (never touching canvas.style, avoiding any layout thrashing)
    const updateSize = () => {
      const rect = button.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      width = Math.round(rect.width);
      btnHeight = Math.round(rect.height);
      const totalH = btnHeight + extraBottom;

      const targetBufferW = Math.round(width * dpr);
      const targetBufferH = Math.round(totalH * dpr);

      if (canvas.width !== targetBufferW || canvas.height !== targetBufferH) {
        canvas.width = targetBufferW;
        canvas.height = targetBufferH;
      }
    };

    updateSize();

    // ResizeObserver watches the button element itself with zero style feedback loop
    const resizeObserver = new ResizeObserver(() => {
      updateSize();
      if (prefersReducedMotion) render(performance.now());
    });
    resizeObserver.observe(button);

    // Window resize ensures immediate update on browser zoom in/out (Ctrl+ / Ctrl-)
    window.addEventListener("resize", updateSize, { passive: true });

    const startTime = performance.now();

    const render = (now: number) => {
      if (width === 0 || btnHeight === 0) return;

      const totalH = btnHeight + extraBottom;
      const elapsedMs = now - startTime;

      ctx.save();
      // Scale coordinates by devicePixelRatio so drawing matches CSS coordinates seamlessly
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, totalH);

      const rimY = btnHeight;

      // ── Natural Hanging Droplets & Viscous Gravity Drips (No straight horizontal lines) ──
      DRIP_SITES.forEach((site) => {
        const x = site.xRatio * width;
        const cycleElapsed = (elapsedMs + site.dripOffset) % site.dripPeriod;
        const progress = cycleElapsed / site.dripPeriod; // 0 to 1

        if (progress < 0.65) {
          // Phase 1: Fluid accumulates locally at droplet site, swelling into a heavy hanging bead
          const swell = progress / 0.65;
          const beadH = 1.0 + swell * 3.8;
          const r = site.beadRadius * (0.65 + swell * 0.35);

          // Natural localized curved pooling adhering to the rim (zero straight line)
          ctx.beginPath();
          ctx.ellipse(x, rimY + beadH * 0.35, r * 1.4, beadH * 0.6, 0, 0, Math.PI);
          ctx.fillStyle = "rgba(42, 4, 8, 0.95)";
          ctx.fill();

          // Hanging droplet bead
          ctx.beginPath();
          ctx.arc(x, rimY + beadH, r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(105, 8, 16, 0.95)";
          ctx.fill();

          // Wet liquid specular reflection dot
          ctx.beginPath();
          ctx.arc(x - r * 0.35, rimY + beadH - r * 0.3, 0.6, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 235, 240, 0.85)";
          ctx.fill();
        } else if (progress < 0.85) {
          // Phase 2: Viscous Elongation under Gravity (stretching fluid neck)
          const dropProgress = (progress - 0.65) / 0.2;
          const easeDrop = dropProgress * dropProgress; // gravity acceleration
          const currentDropY = rimY + 4.5 + easeDrop * (site.maxDropLength - 4.5);
          const r = site.beadRadius;

          // Viscous elongated neck
          ctx.beginPath();
          ctx.moveTo(x - r * 1.3, rimY);
          ctx.bezierCurveTo(
            x - r * 0.35,
            rimY + (currentDropY - rimY) * 0.45,
            x - r * 0.5,
            currentDropY - r * 0.8,
            x - r,
            currentDropY
          );
          ctx.arc(x, currentDropY, r, Math.PI, 0, true);
          ctx.bezierCurveTo(
            x + r * 0.5,
            currentDropY - r * 0.8,
            x + r * 0.35,
            rimY + (currentDropY - rimY) * 0.45,
            x + r * 1.3,
            rimY
          );
          ctx.closePath();

          const neckGrad = ctx.createLinearGradient(0, rimY, 0, currentDropY);
          neckGrad.addColorStop(0, "rgba(35, 3, 6, 0.95)");
          neckGrad.addColorStop(0.55, "rgba(95, 8, 16, 0.92)");
          neckGrad.addColorStop(1, "rgba(140, 12, 24, 0.95)");
          ctx.fillStyle = neckGrad;
          ctx.fill();

          // Droplet bead tip
          ctx.beginPath();
          ctx.arc(x, currentDropY, r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(140, 12, 24, 0.95)";
          ctx.fill();

          // 3D wet specular glint
          ctx.beginPath();
          ctx.arc(x - r * 0.35, currentDropY - r * 0.3, 0.7, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
          ctx.fill();
        } else {
          // Phase 3: Pinch-off & Fall under Gravity
          const fallProgress = (progress - 0.85) / 0.15;
          const fallDist = site.maxDropLength + Math.pow(fallProgress, 1.8) * 16;
          const dropY = rimY + fallDist;
          const alpha = Math.max(0, 1 - fallProgress * 1.5);
          const r = site.beadRadius * 0.92;

          // Residual recoiling meniscus on the rim
          const recoil = Math.sin(fallProgress * Math.PI) * 1.6;
          ctx.beginPath();
          ctx.ellipse(x, rimY + recoil * 0.4, r * 1.1, Math.max(0.4, recoil), 0, 0, Math.PI);
          ctx.fillStyle = "rgba(42, 4, 8, 0.9)";
          ctx.fill();

          // Falling independent liquid droplet
          if (alpha > 0.05 && dropY < totalH) {
            ctx.beginPath();
            ctx.ellipse(x, dropY, r * 0.85, r * 1.15, 0, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(140, 12, 24, ${alpha * 0.95})`;
            ctx.fill();

            // Specular reflection on falling droplet
            ctx.beginPath();
            ctx.arc(x - r * 0.28, dropY - r * 0.25, 0.55, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.85})`;
            ctx.fill();
          }
        }
      });

      ctx.restore(); // restore dpr scale
    };

    let running = true;
    let isVisible = true;
    const loop = (time: number) => {
      if (!running || !isVisible || document.hidden) {
        animId = 0;
        return;
      }
      render(time);
      if (!prefersReducedMotion) {
        animId = requestAnimationFrame(loop);
      }
    };

    const scheduleNext = () => {
      if (running && isVisible && !document.hidden && !prefersReducedMotion && !animId) {
        animId = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible) scheduleNext();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibilityChange = () => {
      if (!document.hidden) scheduleNext();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    if (prefersReducedMotion) {
      render(performance.now());
    } else {
      animId = requestAnimationFrame(loop);
    }

    return () => {
      running = false;
      cancelAnimationFrame(animId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const buttonClasses =
    `relative z-10 flex items-center justify-center gap-3 px-8 py-3.5 rounded-full overflow-hidden transition-all duration-300 font-omen font-bold text-xs sm:text-sm tracking-[0.22em] text-[#F5EFE6] hover:scale-[1.025] active:scale-[0.985] group select-none border-0 border-none hover:bg-white/[0.06] ${className}`;

  const buttonStyle = {
    background: "linear-gradient(180deg, rgba(160, 20, 35, 0.22) 0%, rgba(65, 8, 14, 0.25) 100%)",
    backdropFilter: "blur(0.8px)",
    WebkitBackdropFilter: "blur(0.8px)",
    boxShadow: "0 8px 30px -4px rgba(0, 0, 0, 0.55), inset 0 1px 1px 0 rgba(255, 255, 255, 0.14), inset 0 -1px 1px 0 rgba(0, 0, 0, 0.35)",
  };

  const content = (
    <>
      <span className="relative z-30 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] whitespace-nowrap">
        {text}
      </span>
      <ArrowRight
        size={17}
        className="relative z-30 text-[#ff334b] transition-transform duration-300 group-hover:translate-x-1.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]"
      />
    </>
  );

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Dynamic Blood Droplet Canvas Layer (No straight lines, perfectly adhering to rim) */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 overflow-visible w-full"
        style={{ height: "calc(100% + 34px)" }}
        aria-hidden="true"
      />

      {type ? (
        <button
          ref={buttonRef as React.RefObject<HTMLButtonElement>}
          type={type}
          data-sound="blood"
          onClick={onClick}
          onPointerDown={() => playSound("blood", 0.95)}
          className={buttonClasses}
          style={buttonStyle}
        >
          {content}
        </button>
      ) : (
        <a
          ref={buttonRef as React.RefObject<HTMLAnchorElement>}
          href={href}
          data-sound="blood"
          onClick={onClick}
          onPointerDown={() => playSound("blood", 0.95)}
          className={buttonClasses}
          style={buttonStyle}
        >
          {content}
        </a>
      )}
    </div>
  );
}
