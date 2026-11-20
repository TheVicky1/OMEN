/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#030305",
        ink: {
          950: "#060608",
          900: "#0a0a0d",
          800: "#101014",
          700: "#16161b",
          600: "#1e1e24",
        },
        bone: {
          DEFAULT: "#f6f1e7",
          dim: "#c4beb2",
          mute: "#8f8a82",
        },
        blood: {
          DEFAULT: "#d3122f",
          deep: "#5a0a16",
          glow: "#ff3050",
        },
        ember: "#ff9a3c",
        hazard: "#ffd23a",
        crt: "#3dff8a",
        wraith: "#7fd6ff",
        live: "#4fd1a0",
      },
      fontFamily: {
        sans: ['"Geist Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"Geist Mono Variable"', "ui-monospace", "monospace"],
        serif: ['"Cinzel"', '"Instrument Serif"', "ui-serif", "Georgia", "serif"],
        omen: ['"Syncopate"', '"Cinzel"', "sans-serif"],
        hand: ['"Reenie Beanie"', "cursive"],
        type: ['"Special Elite"', "ui-monospace", "monospace"],
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        grain: {
          "0%,100%": { transform: "translate(0,0)" },
          "20%": { transform: "translate(-3%,2%)" },
          "40%": { transform: "translate(2%,-3%)" },
          "60%": { transform: "translate(-2%,-1%)" },
          "80%": { transform: "translate(3%,3%)" },
        },
        breathe: { "0%,100%": { opacity: "0.55" }, "50%": { opacity: "1" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        grain: "grain 1.2s steps(6) infinite",
        breathe: "breathe 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
