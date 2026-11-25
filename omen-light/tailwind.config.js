/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ivory:      "#FAF8F5",
        cream:      "#F5F0EB",
        sand:       "#EDE8E1",
        "sand-dark":"#D8D1C6",
        navy:       "#0C111D",
        "navy-mid": "#1E2A3A",
        coral:      "#F97316",
        "coral-dark":"#DC4E00",
        mint:       "#10B981",
        sky:        "#3B82F6",
        violet:     "#8B5CF6",
      },
      fontFamily: {
        heading: ['"Archivo Black"', '"Space Grotesk Variable"', "system-ui", "sans-serif"],
        display: ['"Space Grotesk Variable"', "system-ui", "sans-serif"],
        body:    ['"Inter Variable"', "system-ui", "sans-serif"],
      },
      fontSize: {
        "hero":    ["clamp(2.5rem,5vw,4.75rem)", { lineHeight:"1.08", letterSpacing:"-0.03em" }],
        "section": ["clamp(1.75rem,3.6vw,3.125rem)", { lineHeight:"1.14", letterSpacing:"-0.025em" }],
        "subtitle":["clamp(1.125rem,1.6vw,1.375rem)", { lineHeight:"1.65", fontWeight:"400" }],
      },
      /* ── Motion tokens ──────────────────────────────── */
      transitionDuration: {
        "fast":   "160ms",
        "base":   "220ms",
        "medium": "320ms",
        "slow":   "500ms",
      },
      transitionTimingFunction: {
        "spring": "cubic-bezier(0.34, 1.56, 0.64, 1)",
        "smooth": "cubic-bezier(0.16, 1, 0.3, 1)",
        "swift":  "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity:"0", transform:"translateY(20px)" },
          "100%": { opacity:"1", transform:"translateY(0)" },
        },
        fadeIn: {
          "0%":   { opacity:"0" },
          "100%": { opacity:"1" },
        },
        scaleIn: {
          "0%":   { opacity:"0", transform:"scale(0.9)" },
          "100%": { opacity:"1", transform:"scale(1)" },
        },
        float: {
          "0%,100%": { transform:"translateY(0px)" },
          "50%":     { transform:"translateY(-6px)" },
        },
        breathe: {
          "0%,100%": { opacity:"0.6", transform:"scale(1)" },
          "50%":     { opacity:"1",   transform:"scale(1.04)" },
        },
        pulseDot: {
          "0%,100%": { transform:"scale(1)", opacity:"1" },
          "50%":     { transform:"scale(1.5)", opacity:"0.5" },
        },
        drawLine: {
          "0%":   { strokeDashoffset:"1" },
          "100%": { strokeDashoffset:"0" },
        },
        slideInLeft: {
          "0%":   { opacity:"0", transform:"translateX(-16px)" },
          "100%": { opacity:"1", transform:"translateX(0)" },
        },
        slideInRight: {
          "0%":   { opacity:"0", transform:"translateX(16px)" },
          "100%": { opacity:"1", transform:"translateX(0)" },
        },
        messageIn: {
          "0%":   { opacity:"0", transform:"translateY(8px) scale(0.96)" },
          "100%": { opacity:"1", transform:"translateY(0) scale(1)" },
        },
        reactionFloat: {
          "0%":   { opacity:"1", transform:"translateY(0) scale(1)" },
          "100%": { opacity:"0", transform:"translateY(-32px) scale(1.4)" },
        },
      },
      animation: {
        "fade-up":        "fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) forwards",
        "fade-in":        "fadeIn 0.5s ease-out forwards",
        "scale-in":       "scaleIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        "float":          "float 5s ease-in-out infinite",
        "breathe":        "breathe 3s ease-in-out infinite",
        "pulse-dot":      "pulseDot 1.8s ease-in-out infinite",
        "draw-line":      "drawLine 1s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-in-left":  "slideInLeft 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-in-right": "slideInRight 0.5s cubic-bezier(0.16,1,0.3,1) forwards",
        "message-in":     "messageIn 0.4s cubic-bezier(0.16,1,0.3,1) forwards",
        "reaction-float": "reactionFloat 1.2s ease-out forwards",
      },
    },
  },
  plugins: [],
};
