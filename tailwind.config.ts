import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0A0A0A",
          secondary: "#111111",
          tertiary: "#1A1A1A",
          overlay: "#222222",
        },
        border: {
          DEFAULT: "#2A2A2A",
          subtle: "#1E1E1E",
          strong: "#3A3A3A",
        },
        text: {
          primary: "#F5F5F5",
          secondary: "#A0A0A0",
          tertiary: "#606060",
          inverse: "#0A0A0A",
        },
        accent: {
          DEFAULT: "#E8E8E8",
          hover: "#FFFFFF",
        },
        token: {
          DEFAULT: "#7B61FF",
          glow: "rgba(123, 97, 255, 0.15)",
        },
        score: {
          high: "#4AE68A",
          mid: "#F5C842",
          low: "#E85454",
        },
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-up": "fadeUp 0.4s ease-out forwards",
        "scale-in": "scaleIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.8)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
