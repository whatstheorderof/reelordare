import type { Config } from "tailwindcss";

/**
 * All colours are driven by CSS custom properties defined in globals.css and
 * overridden per-theme via `data-theme` on <html>. Components must never
 * hard-code a hex value — always use a token.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        base: "rgb(var(--ror-base) / <alpha-value>)",
        surface: "rgb(var(--ror-surface) / <alpha-value>)",
        "surface-raised": "rgb(var(--ror-surface-raised) / <alpha-value>)",
        panel: "rgb(var(--ror-panel) / <alpha-value>)",
        trim: "rgb(var(--ror-trim) / <alpha-value>)",
        "trim-dim": "rgb(var(--ror-trim-dim) / <alpha-value>)",
        chrome: "rgb(var(--ror-chrome) / <alpha-value>)",
        "chrome-dark": "rgb(var(--ror-chrome-dark) / <alpha-value>)",
        reel: "rgb(var(--ror-reel) / <alpha-value>)",
        "reel-ink": "rgb(var(--ror-reel-ink) / <alpha-value>)",
        accent: "rgb(var(--ror-accent) / <alpha-value>)",
        "accent-soft": "rgb(var(--ror-accent-soft) / <alpha-value>)",
        neon: "rgb(var(--ror-neon) / <alpha-value>)",
        "neon-2": "rgb(var(--ror-neon-2) / <alpha-value>)",
        ink: "rgb(var(--ror-ink) / <alpha-value>)",
        "ink-dim": "rgb(var(--ror-ink-dim) / <alpha-value>)",
        "ink-faint": "rgb(var(--ror-ink-faint) / <alpha-value>)",
        danger: "rgb(var(--ror-danger) / <alpha-value>)",
        success: "rgb(var(--ror-success) / <alpha-value>)",
        warn: "rgb(var(--ror-warn) / <alpha-value>)",
        /**
         * `veil` is the tint used for hairline borders and subtly raised
         * surfaces. It is white in dark themes and black in light ones, so the
         * same `border-veil/10` reads correctly either way.
         */
        veil: "rgb(var(--ror-veil) / <alpha-value>)",
        /** Solid input background. */
        field: "rgb(var(--ror-field) / <alpha-value>)",
        /** Recessed surface behind the reels, toggle tracks and inset panels. */
        well: "rgb(var(--ror-well) / <alpha-value>)",
        /** Foregrounds guaranteed to contrast against their named surface. */
        "on-trim": "rgb(var(--ror-on-trim) / <alpha-value>)",
        "on-neon": "rgb(var(--ror-on-neon) / <alpha-value>)",
        "on-accent": "rgb(var(--ror-on-accent) / <alpha-value>)",
      },
      fontFamily: {
        display: "var(--ror-font-display)",
        body: "var(--ror-font-body)",
      },
      borderRadius: {
        cabinet: "var(--ror-radius-cabinet)",
        card: "var(--ror-radius-card)",
        pill: "999px",
      },
      boxShadow: {
        cabinet: "var(--ror-shadow-cabinet)",
        inset: "var(--ror-shadow-inset)",
        // Glow alpha is per-scheme: a bloom that reads as light on a dark
        // background reads as a smudge on a pale one.
        glow: "0 0 24px rgb(var(--ror-neon) / var(--ror-glow))",
        "glow-accent": "0 0 34px rgb(var(--ror-accent) / var(--ror-glow-strong))",
        card: "0 18px 50px -18px rgb(0 0 0 / 0.75)",
      },
      screens: {
        tv: "1800px",
      },
      keyframes: {
        "marquee-chase": {
          "0%, 100%": { opacity: "1", filter: "brightness(1.4)" },
          "50%": { opacity: "0.35", filter: "brightness(0.7)" },
        },
        "cabinet-shake": {
          "0%, 100%": { transform: "translate3d(0,0,0)" },
          "20%": { transform: "translate3d(-1.5px, 1px, 0)" },
          "40%": { transform: "translate3d(1.5px, -1px, 0)" },
          "60%": { transform: "translate3d(-1px, -1.5px, 0)" },
          "80%": { transform: "translate3d(1px, 1.5px, 0)" },
        },
        "pulse-ready": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgb(var(--ror-accent) / 0.55)" },
          "70%": { boxShadow: "0 0 0 22px rgb(var(--ror-accent) / 0)" },
        },
        "rise-in": {
          from: { opacity: "0", transform: "translateY(18px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-140% 0" },
          "100%": { backgroundPosition: "240% 0" },
        },
        "slow-spin": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "marquee-chase": "marquee-chase 1.1s ease-in-out infinite",
        "cabinet-shake": "cabinet-shake 0.28s linear infinite",
        "pulse-ready": "pulse-ready 2.1s cubic-bezier(0.4,0,0.6,1) infinite",
        "rise-in": "rise-in 0.45s cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 3.2s linear infinite",
        "slow-spin": "slow-spin 22s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
