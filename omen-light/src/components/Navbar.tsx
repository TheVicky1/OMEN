import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Video, ArrowUpRight } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Trust", href: "#trust" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-5 md:px-8 lg:px-12 pt-4 md:pt-5 pointer-events-none"
    >
      <nav
        className={`glass-nav max-w-7xl mx-auto flex items-center justify-between gap-6 px-6 md:px-10 py-3.5 rounded-full w-full pointer-events-auto transition-all duration-300 ${
          scrolled
            ? "shadow-[0_12px_40px_rgba(12,17,29,0.08)] !bg-white/65"
            : "shadow-[0_4px_28px_rgba(12,17,29,0.04)] !bg-white/40"
        }`}
        aria-label="Main Navigation"
      >
        {/* Brand Logo */}
        <a
          href="#"
          className="flex items-center gap-3 shrink-0 group focus-visible:ring-2 focus-visible:ring-coral/40 rounded-full"
          aria-label="OMEN home"
        >
          <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-sm shadow-navy/20">
            <Video size={15} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-heading text-2xl text-navy tracking-tight leading-none group-hover:text-coral transition-colors duration-200">
            OMEN
          </span>
        </a>

        {/* Desktop Nav Links */}
        <div 
          className="hidden md:flex items-center gap-1.5 relative px-1 py-0.5 rounded-full"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {navLinks.map((link, idx) => (
            <a
              key={link.label}
              href={link.href}
              onMouseEnter={() => setHoveredIdx(idx)}
              className="relative px-5 py-2 text-base font-display font-semibold tracking-wide text-navy/70 hover:text-navy rounded-full transition-colors duration-200 z-10 focus-visible:ring-2 focus-visible:ring-coral/40"
            >
              {hoveredIdx === idx && (
                <motion.div
                  layoutId="nav-hover-pill"
                  className="absolute inset-0 bg-navy/[0.06] rounded-full -z-10"
                  transition={{ type: "spring", stiffness: 450, damping: 30 }}
                />
              )}
              {link.label}
            </a>
          ))}
        </div>

        {/* Action Button */}
        <div className="hidden md:flex items-center gap-3">
          <motion.a
            href="#cta"
            whileHover={{ scale: 1.05, y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="group inline-flex items-center gap-2 px-6 py-2.5 bg-coral text-white font-display font-bold text-sm md:text-base rounded-full shrink-0 transition-all duration-200 hover:bg-coral-dark hover:shadow-lg hover:shadow-coral/30 focus-visible:ring-2 focus-visible:ring-coral/40"
          >
            <span>Start a Call</span>
            <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </motion.a>
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-navy rounded-full hover:bg-navy/5 transition-colors focus-visible:ring-2 focus-visible:ring-coral/40"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span
                key="x"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <X size={20} />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <Menu size={20} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-7xl mx-auto mt-2.5 glass-nav rounded-2xl p-5 md:hidden shadow-xl pointer-events-auto"
          >
            <div className="flex flex-col gap-1.5">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-navy hover:bg-navy/[0.05] rounded-xl transition-all"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-2 pt-3 border-t border-navy/5">
                <a
                  href="#cta"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-coral text-white font-display font-bold text-sm rounded-full shadow-md shadow-coral/20"
                >
                  <span>Start a Call</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
