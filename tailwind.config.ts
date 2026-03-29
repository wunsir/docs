import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--color-canvas) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        "surface-strong": "rgb(var(--color-surface-strong) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        accent: "rgb(var(--color-accent) / <alpha-value>)",
        "accent-soft": "rgb(var(--color-accent-soft) / <alpha-value>)",
        sun: "rgb(var(--color-sun) / <alpha-value>)",
        coral: "rgb(var(--color-coral) / <alpha-value>)",
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Noto Sans SC"', "sans-serif"],
        body: ['"Noto Sans SC"', "sans-serif"],
      },
      boxShadow: {
        panel: "0 24px 80px rgba(28, 39, 64, 0.12)",
        float: "0 18px 40px rgba(14, 148, 126, 0.16)",
      },
      borderRadius: {
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
} satisfies Config;

