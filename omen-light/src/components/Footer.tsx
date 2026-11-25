import { Video, ArrowUpRight, ShieldCheck, ArrowUp } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }

  return (
    <footer className="pt-20 pb-0 bg-ivory/80 backdrop-blur-md border-t border-navy/[0.06] relative overflow-hidden select-none">
      {/* Background soft glow */}
      <div
        className="absolute top-0 right-1/4 w-[600px] h-[300px] pointer-events-none rounded-full"
        style={{ background: "radial-gradient(circle, rgba(249,115,22,0.035) 0%, transparent 70%)" }}
      />

      <div className="section-container relative z-10">
        {/* Navigation & Information Grid */}
        <div className="grid grid-cols-1 md:grid-cols-[1.5fr_1fr_1fr_1fr] gap-10 md:gap-8 pb-14 border-b border-navy/[0.06]">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center shadow-xs">
                <Video size={14} className="text-white" strokeWidth={2.5} />
              </div>
              <span className="font-display font-black text-navy text-lg tracking-tight">
                OMEN
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-sm leading-relaxed">
              Browser-based, zero-friction video conferencing. Direct WebRTC peer connections with crystal clarity.
            </p>
            {/* System Status Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-navy/8 text-xs font-semibold text-slate-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All systems operational · 99.9% uptime</span>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-navy/50 mb-4">
              Product
            </h4>
            <ul className="space-y-3 text-sm text-slate-600 font-medium">
              <li>
                <a href="#features" className="hover:text-coral transition-colors">Instant Links</a>
              </li>
              <li>
                <a href="#features" className="hover:text-coral transition-colors">HD Adaptive Video</a>
              </li>
              <li>
                <a href="#features" className="hover:text-coral transition-colors">Screen Sharing</a>
              </li>
              <li>
                <a href="#features" className="hover:text-coral transition-colors">In-Call Chat & Reactions</a>
              </li>
            </ul>
          </div>

          {/* Architecture & Trust */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-navy/50 mb-4">
              Security
            </h4>
            <ul className="space-y-3 text-sm text-slate-600 font-medium">
              <li className="flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>DTLS-SRTP Encrypted</span>
              </li>
              <li>
                <a href="#trust" className="hover:text-coral transition-colors">No Account Policy</a>
              </li>
              <li>
                <a href="#trust" className="hover:text-coral transition-colors">Zero Tracking</a>
              </li>
              <li>
                <a href="#faq" className="hover:text-coral transition-colors">Privacy FAQ</a>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-navy/50 mb-4">
              Get Started
            </h4>
            <div className="space-y-3">
              <a
                href="#cta"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-coral hover:text-coral-dark transition-colors group"
              >
                <span>Launch meeting now</span>
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <p className="text-xs text-slate-500 leading-normal">
                No app installation required. Compatible with modern Chromium, Safari, and Firefox.
              </p>
            </div>
          </div>
        </div>

        {/* Metadata & Copyright Bar */}
        <div className="py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 border-b border-navy/[0.04]">
          <p>© {currentYear} OMEN Video. Crafted for fluid human connection.</p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-400">WebRTC Direct Connections</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-navy transition-colors font-semibold group"
            >
              <span>Back to top</span>
              <ArrowUp size={14} className="transition-transform group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Oversized Gradient Watermark (Kenzoil Inspired Light Orange Watermark) ── */}
      <div className="w-full overflow-hidden flex justify-center items-end pointer-events-none select-none relative -mt-4">
        <h2
          className="font-heading text-center tracking-[-0.05em] leading-[0.76] uppercase m-0 p-0 translate-y-[42%]"
          style={{
            fontSize: "clamp(6.5rem, 26vw, 34rem)",
            backgroundImage: "linear-gradient(180deg, rgba(251, 146, 60, 0.45) 0%, rgba(253, 186, 116, 0.28) 52%, rgba(254, 215, 170, 0.08) 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          OMEN
        </h2>
      </div>
    </footer>
  );
}
