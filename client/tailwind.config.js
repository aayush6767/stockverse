/** @type {import('tailwindcss').Config} */
export default {
  important: ".app-shell",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        display: ['"Funnel Display"', "system-ui", "sans-serif"],
        sans: ['"Funnel Sans"', "system-ui", "sans-serif"],
        mono: ['"DM Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        paper: "#eef0f3",
        surface: "#e2e5ea",
        ink: "#0b0c0e",
        muted: "#5d6470",
        cobalt: "#1f2de6",
        primary: {
          50: "#eef1ff",
          100: "#dfe4ff",
          200: "#c4cdff",
          300: "#9aa9ff",
          400: "#6378ff",
          500: "#3549f5",
          600: "#1f2de6",
          700: "#1924c2",
          800: "#17209b",
          900: "#171f7c",
        },
        dark: {
          50: "#f7f8fa",
          100: "#eef0f3",
          200: "#e2e5ea",
          300: "#cbd0d8",
          400: "#8c939f",
          500: "#5d6470",
          600: "#404650",
          700: "#282c33",
          800: "#17181a",
          900: "#101113",
          950: "#0b0c0e",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "slide-up": "slideUp 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)",
        "fade-in": "fadeIn 0.24s cubic-bezier(0.2, 0.8, 0.2, 1)",
      },
      keyframes: {
        slideUp: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};
