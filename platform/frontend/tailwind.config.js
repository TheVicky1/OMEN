/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        omen: {
          bg: '#050507',
          surface: '#0f0f15',
          border: '#1f1f2e',
          crimson: '#e50914',
          accent: '#800410',
        },
      },
    },
  },
  plugins: [],
}
