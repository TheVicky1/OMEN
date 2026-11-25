export default function Footer() {
  return (
    <footer className="py-12 bg-ivory border-t border-navy/5">
      <div className="section-container">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center">
              <span className="text-white font-display font-bold text-xs">O</span>
            </div>
            <span className="font-display font-bold text-navy text-base tracking-tight">
              OMEN
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#features" className="hover:text-navy transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-navy transition-colors">How It Works</a>
            <a href="#faq" className="hover:text-navy transition-colors">FAQ</a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} OMEN. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
