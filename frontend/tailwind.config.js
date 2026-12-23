/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#090B10",
        slatebase: "#11151D",
        card: "#171C26",
        amber: {
          accent: "#D98245",
        },
        cobalt: {
          muted: "#648FC5",
        },
        cyan: {
          soft: "#80B9C7",
        },
        crimson: {
          muted: "#A94E55",
        },
        gold: {
          warm: "#C5A46D",
        },
        ink: {
          primary: "#ECEEF3",
          secondary: "#929BAA",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "system-ui", "sans-serif"],
        sans: ["'Figtree'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        ambient: "0 20px 50px -20px rgba(0, 0, 0, 0.75)",
        "amber-glow": "0 0 40px -12px rgba(217, 130, 69, 0.25)",
        "blue-glow": "0 0 40px -12px rgba(100, 143, 197, 0.22)",
      },
    },
  },
  plugins: [],
};
