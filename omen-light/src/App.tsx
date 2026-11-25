import BackgroundSystem from "./components/BackgroundSystem";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Features from "./components/Features";
import HowItWorks from "./components/HowItWorks";
import Testimonials from "./components/Testimonials";
import Trust from "./components/Trust";
import FAQ from "./components/FAQ";
import FinalCTA from "./components/FinalCTA";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen relative text-navy selection:bg-coral selection:text-white">
      {/* ── Continuous Scroll-Reactive Background System ── */}
      <BackgroundSystem />

      {/* ── Page Content (Z-indexed above background) ── */}
      <div className="relative z-10 flex flex-col">
        <Navbar />
        <Hero />
        <Marquee />
        <Features />
        <HowItWorks />
        <Testimonials />
        <Trust />
        <FAQ />
        <FinalCTA />
        <Footer />
      </div>
    </div>
  );
}
