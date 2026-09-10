import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        storm: {
          bg: "#0A1B33",
          deep: "#061224",
          surface: "#122644",
          raised: "#1C3A63",
          border: "#264873",
          mist: "#93A2BB",
          fog: "#5E7292",
        },
        electric: {
          DEFAULT: "#4DA3FF",
          soft: "#7FC1FF",
          dim: "#2C6FBF",
        },
        safe: {
          DEFAULT: "#3ECF8E",
          soft: "#8CE6B8",
        },
        caution: {
          DEFAULT: "#F5A623",
          soft: "#FBCB7E",
        },
        danger: {
          DEFAULT: "#FF5C5C",
          soft: "#FF9A9A",
        },
      },
      fontFamily: {
        display: ["var(--font-montserrat)", "sans-serif"],
        body: ["var(--font-montserrat)", "sans-serif"],
      },
      backgroundImage: {
        "storm-gradient":
          "radial-gradient(circle at top, rgba(116, 170, 255, 0.18) 0%, rgba(116, 170, 255, 0.05) 16%, transparent 28%), linear-gradient(180deg, #0a1d35 0%, #0B1E35 32%, #071622 100%)",
        "header-gradient":
          "linear-gradient(180deg, rgba(10, 25, 40, 0.1) 0%, rgba(10, 25, 40, 0.02) 100%)",
        "gauge-glow":
          "linear-gradient(90deg, rgba(77,163,255,0.15), rgba(77,163,255,0.55))",
      },
      boxShadow: {
        card: "0 8px 30px -12px rgba(4, 12, 26, 0.6)",
        glow: "0 0 24px -4px rgba(77, 163, 255, 0.45)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      animation: {
        "rain-fall": "rain-fall linear infinite",
        flicker: "flicker 2.4s ease-in-out infinite",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
      keyframes: {
        "rain-fall": {
          "0%": { transform: "translateY(-10%)", opacity: "0" },
          "10%": { opacity: "1" },
          "100%": { transform: "translateY(110%)", opacity: "0" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "45%": { opacity: "1" },
          "48%": { opacity: "0.35" },
          "51%": { opacity: "1" },
          "53%": { opacity: "0.5" },
          "56%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
