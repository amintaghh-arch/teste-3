import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#0F1115",
        surface: "#161A22",
        surface2: "#1D222C",
        paper: "#F7F5F0",
        paperdim: "#EAE7DE",
        signal: "#E8483A",
        confirm: "#3EBD7E",
        muted: "#9BA0AC",
        line: "#2A2F3A",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        "scan-line": "linear-gradient(180deg, transparent 0%, rgba(232,72,58,0.25) 50%, transparent 100%)",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-10%)" },
          "100%": { transform: "translateY(110%)" },
        },
        markin: {
          "0%": { opacity: "0", transform: "translateX(-4px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        scan: "scan 3.2s ease-in-out infinite",
        markin: "markin 0.4s ease-out forwards",
      },
    },
  },
  plugins: [],
};
export default config;
