import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="pt-20 pb-0 bg-ivory/80 backdrop-blur-md border-t border-navy/[0.06] relative overflow-hidden select-none">
      {/* Background soft glow */}
      <div
        className="absolute top-0 right-1/4 w-[600px] h-[300px] pointer-events-none rounded-full"
        style={{ background: "radial-gradient(circle, rgba(249,115,22,0.035) 0%, transparent 70%)" }}
      />

      <div className="section-container relative z-10">
        {/* Main Footer Layout: Brand anchored left, 3 balanced columns right */}
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 pb-14 border-b border-navy/[0.06]">
          {/* Brand info */}
          <div className="space-y-4 max-w-xs">
            <div className="flex items-center">
              <Logo height={22} />
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Simple, crystal-clear video calls for everyone. Share a link and start talking in seconds.
            </p>
          </div>

          {/* Balanced Right Navigation Columns */}
          <div className="grid grid-cols-2 gap-12 lg:gap-20 w-full md:w-auto">
            {/* Product */}
            <div>
              <h4 className="font-display font-bold text-[11px] uppercase tracking-[0.14em] text-navy/45 mb-4">
                Product
              </h4>
              <ul className="space-y-2.5 text-sm text-slate-600 font-medium">
                <li>
                  <a href="#features" className="hover:text-coral transition-colors">Instant Links</a>
                </li>
                <li>
                  <a href="#features" className="hover:text-coral transition-colors">HD Video & Audio</a>
                </li>
                <li>
                  <a href="#features" className="hover:text-coral transition-colors">Screen Sharing</a>
                </li>
                <li>
                  <a href="#features" className="hover:text-coral transition-colors">Chat & Reactions</a>
                </li>
              </ul>
            </div>

            {/* Get Started */}
            <div>
              <h4 className="font-display font-bold text-[11px] uppercase tracking-[0.14em] text-navy/45 mb-4">
                Get Started
              </h4>
              <div className="space-y-3">
                <a
                  href="#cta"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-coral hover:bg-coral-dark text-white text-xs font-display font-semibold shadow-sm hover:shadow-md transition-all group"
                >
                  <span>Start a Free Call</span>
                  <ArrowUpRight size={13} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
                <p className="text-xs text-slate-500 leading-relaxed max-w-[200px]">
                  No downloads or sign-ups required. Works in any browser.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 border-b border-navy/[0.04]">
          <p className="text-xs sm:text-sm text-slate-500">
            © {currentYear} OMEN. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-xs sm:text-sm font-medium">
            <a
              href="#trust"
              className="text-slate-600 hover:text-navy transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="#faq"
              className="text-slate-600 hover:text-navy transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>
      </div>

      {/* ── Oversized Gradient Watermark ── */}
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
