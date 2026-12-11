/** @type {import('tailwindcss').Config} */
// The ONLY colors in this project. Use these names in classes: bg-midnight, text-cyan, etc.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#080B16",
        cyan: "#08D9F5",
        purple: "#8B5CF6",
      },
      fontFamily: {
        sans: ["Inter", "Cairo", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
      boxShadow: {
        neonCyan: "0 0 24px rgba(8,217,245,0.35)",
        neonPurple: "0 0 24px rgba(139,92,246,0.45)",
      },
      keyframes: {
        shimmer: { to: { backgroundPosition: "200% center" } },
      },
      animation: { shimmer: "shimmer 6s linear infinite" },
    },
  },
  plugins: [],
};
