import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Video } from "lucide-react";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 md:px-6 pt-5"
    >
      <nav
        className={`glass-nav flex items-center justify-between gap-6 rounded-full px-5 py-2.5 w-full transition-all duration-500 ease-out ${
          scrolled ? "max-w-xl" : "max-w-2xl"
        }`}
      >
        {/* Logo */}
        <a
          href="#"
          className="flex items-center gap-2 shrink-0 group"
          aria-label="OMEN home"
        >
          <div className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Video size={14} className="text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-extrabold text-navy text-lg tracking-tight leading-none">
            OMEN
          </span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="px-4 py-1.5 text-sm font-medium text-slate-500 hover:text-navy rounded-full hover:bg-navy/[0.06] transition-all duration-200"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* CTA */}
        <a
          href="#cta"
          className="hidden md:inline-flex items-center gap-1.5 px-5 py-2 bg-coral text-white font-display font-bold text-sm rounded-full shrink-0 transition-all duration-300 hover:bg-coral-dark hover:shadow-lg hover:shadow-coral/25 hover:-translate-y-px"
        >
          Start a Call
        </a>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 text-navy rounded-full hover:bg-navy/5 transition-colors"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          <AnimatePresence mode="wait">
            {mobileOpen ? (
              <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                <X size={20} />
              </motion.span>
            ) : (
              <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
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
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-full mt-2 left-4 right-4 glass-nav rounded-2xl p-3 md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-slate-600 hover:text-navy hover:bg-navy/[0.05] rounded-xl transition-all"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-1 pt-2 border-t border-navy/5">
                <a
                  href="#cta"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center px-4 py-3 bg-coral text-white font-display font-bold text-sm rounded-full"
                >
                  Start a Call
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
