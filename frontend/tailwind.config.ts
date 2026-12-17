import type { Config } from "tailwindcss";

// Design tokens for the JTR Lab dashboard (see docs/architecture.md for the
// full rationale). Dark, terminal-inspired, but restrained: one accent color
// used deliberately rather than neon-everywhere.
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#0B0E0C", // near-black charcoal, base background
          raised: "#131713",  // panels / cards
          border: "#1F2621",
        },
        ink: {
          DEFAULT: "#E6EDE8", // primary text
          muted: "#8FA096",   // secondary text
        },
        signal: {
          DEFAULT: "#3DDC84", // phosphor green — success / active state, used sparingly
          dim: "#2A8F57",
        },
        caution: "#E0A93E",   // amber — warnings, in-progress
        danger: "#E05B4F",    // failed jobs / errors
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        DEFAULT: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
