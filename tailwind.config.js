/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        app: {
          canvas: "rgb(var(--app-canvas) / <alpha-value>)",
          surface: "rgb(var(--app-surface) / <alpha-value>)",
          soft: "rgb(var(--app-soft) / <alpha-value>)",
          ink: "rgb(var(--app-ink) / <alpha-value>)",
          muted: "rgb(var(--app-muted) / <alpha-value>)",
          line: "rgb(var(--app-line) / <alpha-value>)",
          teal: "rgb(var(--app-teal) / <alpha-value>)",
          tealSoft: "rgb(var(--app-teal-soft) / <alpha-value>)",
          amber: "rgb(var(--app-amber) / <alpha-value>)",
          red: "rgb(var(--app-red) / <alpha-value>)"
        }
      },
      boxShadow: {
        hairline: "0 0 0 1px rgba(15, 23, 42, 0.07)",
        soft: "0 16px 45px rgba(15, 23, 42, 0.08)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"]
      }
    }
  },
  plugins: []
};
