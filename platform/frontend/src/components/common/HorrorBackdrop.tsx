import { memo, useEffect, useId, useRef } from 'react';
import { BurningSkullCursor } from './BurningSkullCursor.js';
import { playUiHoverSound } from '../../services/uiAudio.js';

/** Metallic OMEN wordmark matching the dark horror landing aesthetic */
export function OmenWordmark({ height = 24 }: { height?: number }) {
  return (
    <span className="inline-flex items-center select-none" aria-label="OMEN">
      <svg
        height={height}
        viewBox="0 0 144 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="overflow-visible drop-shadow-[0_2px_16px_rgba(220,38,38,0.4)]"
      >
        <defs>
          <linearGradient id="platform-logo-metal" x1="0" y1="0" x2="0" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="45%" stopColor="#ece6da" />
            <stop offset="80%" stopColor="#c2b9a7" />
            <stop offset="100%" stopColor="#7a7160" />
          </linearGradient>
        </defs>
        <path
          d="M 17,7 C 25.5,7 31.5,13 31.5,19.5 C 31.5,26 25.5,32 17,32 C 8.5,32 2.5,26 2.5,19.5 C 2.5,13 8.5,7 17,7 Z M 17,10.5 C 11.5,10.5 6.5,14.5 6.5,19.5 C 6.5,24.5 11.5,28.5 17,28.5 C 22.5,28.5 27.5,24.5 27.5,19.5 C 27.5,14.5 22.5,10.5 17,10.5 Z"
          fill="url(#platform-logo-metal)"
        />
        <path
          d="M 39,7.5 L 39,30.5 L 42.5,30.5 L 42.5,16 C 44.5,21.5 49,25.5 55,25.5 C 61,25.5 65.5,21.5 67.5,16 L 67.5,30.5 L 71,30.5 L 71,7.5 L 67.5,7.5 C 65.5,13.5 61.5,18.5 55,18.5 C 48.5,18.5 44.5,13.5 42.5,7.5 Z"
          fill="url(#platform-logo-metal)"
        />
        <path
          d="M 79,7.5 L 97,7.5 L 97,10.8 L 82.5,10.8 L 82.5,17.2 L 94.5,17.2 L 94.5,20.4 L 82.5,20.4 L 82.5,27.2 L 97.5,27.2 L 97.5,30.5 L 79,30.5 Z"
          fill="url(#platform-logo-metal)"
        />
        <path
          d="M 105,7.5 L 108.5,7.5 L 122.5,26.5 L 122.5,7.5 L 125.5,7.5 L 125.5,30.5 L 122,30.5 L 108,11.5 L 108,30.5 L 105,30.5 Z"
          fill="url(#platform-logo-metal)"
        />
      </svg>
    </span>
  );
}

/** Mathematically aligned corner spider web SVG with soft radial fade-out */
export function CornerSpiderWeb({ className = '' }: { className?: string }) {
  // 7 radial angles from 4deg to 86deg
  const angles = [4, 17, 31, 45, 59, 73, 86].map((deg) => (deg * Math.PI) / 180);
  const maxR = 250;
  const rings = [34, 66, 102, 142, 186, 232];
  const maskId = `omen-web-fade-${useId().replace(/:/g, '')}`;

  const pt = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;

  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id={maskId} cx="0" cy="0" r="255" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="68%" stopColor="white" stopOpacity="0.85" />
          <stop offset="100%" stopColor="black" stopOpacity="0" />
        </radialGradient>
        <mask id={`${maskId}-mask`}>
          <rect x="0" y="0" width="260" height="260" fill={`url(#${maskId})`} />
        </mask>
      </defs>

      <g mask={`url(#${maskId}-mask)`}>
        {/* Radial anchor threads */}
        <g stroke="currentColor" strokeWidth="1.05" strokeLinecap="round">
          {angles.map((a, i) => (
            <line
              key={i}
              x1="0"
              y1="0"
              x2={(maxR * Math.cos(a)).toFixed(1)}
              y2={(maxR * Math.sin(a)).toFixed(1)}
            />
          ))}
        </g>

        {/* Smooth concentric sagged web rings connecting exact ray intersections */}
        <g stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" fill="none">
          {rings.map((r, rIdx) => {
            const d = angles
              .slice(0, -1)
              .map((a1, i) => {
                const a2 = angles[i + 1];
                const midA = (a1 + a2) / 2;
                const sagR = r * 0.84;
                const start = i === 0 ? `M ${pt(r, a1)}` : '';
                return `${start} Q ${pt(sagR, midA)} ${pt(r, a2)}`;
              })
              .join(' ');
            return <path key={rIdx} d={d} />;
          })}
        </g>
      </g>
    </svg>
  );
}

/** Swaying spider + silk thread pendulum with floaty, bouncy cursor-avoidance physics */
export function HangingSpider({
  className = '',
  threadLength = 200,
}: {
  className?: string;
  threadLength?: number;
}) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const pendulumRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const spiderWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let angle = 0; // radians, positive = swung right
    let velAngle = 0;
    let stretch = 0; // px vertical bounce (negative = recoils up)
    let velStretch = 0;

    let mouseX = -9999;
    let mouseY = -9999;
    let rafId = 0;
    let lastTime = performance.now();
    let ax = 0;
    let ay = 0;
    let hasAnchor = false;
    let wasNearSpider = false;

    const updateAnchorRect = () => {
      const anchorEl = anchorRef.current;
      if (!anchorEl) return;
      const rect = anchorEl.getBoundingClientRect();
      ax = rect.left + rect.width / 2;
      ay = rect.top;
      hasAnchor = true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    const handleLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };

    updateAnchorRect();
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave);
    window.addEventListener('resize', updateAnchorRect, { passive: true });
    window.addEventListener('scroll', updateAnchorRect, { passive: true });

    const tick = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!hasAnchor) {
        updateAnchorRect();
      }

      if (hasAnchor) {
        const curLen = Math.max(40, threadLength + stretch);
        const sx = ax - Math.sin(angle) * curLen;
        const sy = ay + Math.cos(angle) * curLen;

        // Shortest distance from cursor to the line segment (anchor -> spider)
        const vx = sx - ax;
        const vy = sy - ay;
        const lenSq = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((mouseX - ax) * vx + (mouseY - ay) * vy) / lenSq));
        const closestX = ax + t * vx;
        const closestY = ay + t * vy;

        const dx = closestX - mouseX;
        const dy = closestY - mouseY;
        const dist = Math.hypot(dx, dy);

        // Ambient gentle float target
        const ambientAngle = Math.sin(now * 0.0014 + threadLength) * 0.045;
        const ambientStretch = Math.sin(now * 0.0021 + threadLength) * 4;

        let targetAngle = ambientAngle;
        let targetStretch = ambientStretch;

        const triggerRadius = 135;
        const isNearSpider = dist < triggerRadius;
        if (isNearSpider && !wasNearSpider) {
          playUiHoverSound('spiderScurry', 0.45, 1400);
        }
        wasNearSpider = isNearSpider;
        if (isNearSpider) {
          const strength = (triggerRadius - dist) / triggerRadius;
          // Push horizontally away from cursor; if cursor is directly aligned, bias away from nearest edge
          const horizSign = Math.abs(dx) > 4 ? Math.sign(dx) : ax > window.innerWidth / 2 ? -1 : 1;
          // Note: positive angle swings left (-sin(angle)), so negate horizSign
          targetAngle = -horizSign * (0.28 + strength * 0.58);
          // Recoil upward slightly when cursor gets close to spider
          targetStretch = -Math.min(threadLength * 0.32, strength * 42);
        }

        // Damped spring physics for bouncy, floaty motion
        const angleStiffness = 38;
        const angleDamping = 5.4;
        const stretchStiffness = 55;
        const stretchDamping = 6.2;

        velAngle += ((targetAngle - angle) * angleStiffness - velAngle * angleDamping) * dt;
        angle += velAngle * dt;

        velStretch += ((targetStretch - stretch) * stretchStiffness - velStretch * stretchDamping) * dt;
        stretch += velStretch * dt;

        // Apply to DOM without React re-renders (60fps)
        const activeLen = Math.max(40, threadLength + stretch);
        if (pendulumRef.current) {
          pendulumRef.current.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
        }
        if (pathRef.current) {
          // Subtle bow in the silk thread proportional to angular velocity
          const bow = Math.max(-18, Math.min(18, velAngle * 14));
          pathRef.current.setAttribute(
            'd',
            `M 20 0 Q ${20 + bow} ${activeLen * 0.5} 20 ${activeLen}`
          );
        }
        if (spiderWrapRef.current) {
          spiderWrapRef.current.style.transform = `translateY(${activeLen - 4}px)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('resize', updateAnchorRect);
      window.removeEventListener('scroll', updateAnchorRect);
    };
  }, [threadLength]);

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ width: 40, height: threadLength + 40 }}
    >
      <div
        ref={pendulumRef}
        className="relative w-full h-full"
        style={{ transformOrigin: '20px 0px' }}
      >
        {/* Curved elastic silk thread */}
        <svg
          width="40"
          height={threadLength + 60}
          viewBox={`0 0 40 ${threadLength + 60}`}
          fill="none"
          className="absolute top-0 left-0 overflow-visible"
        >
          <defs>
            <linearGradient id={`silk-grad-${threadLength}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="55%" stopColor="rgba(255,255,255,0.4)" />
              <stop offset="100%" stopColor="rgba(239,68,68,0.8)" />
            </linearGradient>
          </defs>
          <path
            ref={pathRef}
            d={`M 20 0 Q 20 ${threadLength * 0.5} 20 ${threadLength}`}
            stroke={`url(#silk-grad-${threadLength})`}
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </svg>

        {/* Spider attached directly to the tip of the thread */}
        <div
          ref={spiderWrapRef}
          data-spider-body
          className="absolute top-0 left-1/2 -ml-[15px]"
          style={{ transform: `translateY(${threadLength - 4}px)` }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="drop-shadow-[0_0_10px_rgba(220,38,38,0.75)]"
          >
            <g stroke="#d4d4d8" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 15 L7 10 L4 13" />
              <path d="M13 17 L6 16 L3 20" />
              <path d="M13 19 L7 22 L5 27" />
              <path d="M14 21 L10 26 L9 30" />
              <path d="M19 15 L25 10 L28 13" />
              <path d="M19 17 L26 16 L29 20" />
              <path d="M19 19 L25 22 L27 27" />
              <path d="M18 21 L22 26 L23 30" />
            </g>
            <ellipse cx="16" cy="14" rx="4.2" ry="5.2" fill="#08060a" stroke="#dc2626" strokeWidth="0.95" />
            <circle cx="16" cy="20.5" r="2.6" fill="#08060a" stroke="#dc2626" strokeWidth="0.85" />
            <circle cx="15" cy="22" r="0.6" fill="#ef4444" />
            <circle cx="17" cy="22" r="0.6" fill="#ef4444" />
            <path d="M15.2 12.5 L16.8 12.5 L16 14 L16.8 15.5 L15.2 15.5 L16 14 Z" fill="#dc2626" />
          </svg>
        </div>
      </div>
    </div>
  );
}

const EMBERS = [
  { left: '12%', size: '2px', duration: '14s', delay: '0s' },
  { left: '26%', size: '3px', duration: '18s', delay: '3s' },
  { left: '41%', size: '2px', duration: '12s', delay: '6s' },
  { left: '58%', size: '2.5px', duration: '16s', delay: '1.5s' },
  { left: '74%', size: '3px', duration: '15s', delay: '4.5s' },
  { left: '88%', size: '2px', duration: '13s', delay: '2s' },
];

/** Shared atmospheric horror canvas (blood-crimson aura, grain, embers, spider webs) */
export const HorrorBackdrop = memo(function HorrorBackdrop() {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <div
          className="animate-mist-pulse absolute inset-0"
          style={{
            backgroundImage: [
              'radial-gradient(ellipse 46% 44% at 32% 50%, rgba(165, 14, 24, 0.34) 0%, rgba(85, 8, 16, 0.2) 42%, rgba(4, 3, 5, 0) 78%)',
              'radial-gradient(ellipse 75% 65% at 80% 80%, rgba(95, 8, 16, 0.18) 0%, transparent 65%)',
            ].join(', '),
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
        {EMBERS.map((e, idx) => (
          <span
            key={idx}
            className="animate-ember-rise absolute bottom-0 rounded-full bg-red-500/75 shadow-[0_0_8px_rgba(239,68,68,0.8)]"
            style={{
              left: e.left,
              width: e.size,
              height: e.size,
              animationDuration: e.duration,
              animationDelay: e.delay,
            }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 82% 82% at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.88) 100%)',
          }}
        />
      </div>

      <CornerSpiderWeb className="pointer-events-none fixed top-0 left-0 w-48 h-48 sm:w-72 sm:h-72 text-white/[0.22] z-0" />
      <CornerSpiderWeb className="pointer-events-none fixed top-0 right-0 w-48 h-48 sm:w-72 sm:h-72 text-red-300/[0.22] -scale-x-100 z-0" />
      <CornerSpiderWeb className="pointer-events-none fixed bottom-0 left-0 w-40 h-40 sm:w-64 sm:h-64 text-white/[0.11] -scale-y-100 z-0" />
      <CornerSpiderWeb className="pointer-events-none fixed bottom-0 right-0 w-40 h-40 sm:w-64 sm:h-64 text-red-300/[0.21] scale-x-[-1] scale-y-[-1] z-0" />
      <HangingSpider className="fixed top-0 right-10 sm:right-24 z-10 opacity-95" threadLength={210} />
      <HangingSpider className="hidden md:block fixed top-0 left-16 z-10 opacity-85" threadLength={88} />
      <BurningSkullCursor />
    </>
  );
});

