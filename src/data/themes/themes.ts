/**
 * Theme tokens. Each theme is a flat map of CSS custom properties applied to
 * the <html> element. Colour values are space-separated RGB channels so
 * Tailwind can apply the `/ <alpha-value>` modifier.
 */

export type ThemeId =
  | "neon-arcade"
  | "classic-vegas"
  | "luxury-casino"
  | "retro-80s"
  | "beach-bar"
  | "pirate"
  | "magic"
  | "disco";

export type ThemeTokens = Record<string, string>;

export type Theme = {
  id: ThemeId;
  name: string;
  blurb: string;
  /** Small swatch used in the theme picker. */
  swatch: [string, string, string];
  tokens: ThemeTokens;
};

const SHARED: ThemeTokens = {
  "--ror-font-display":
    "'Bebas Neue Fallback', 'Haettenschweiler', 'Arial Narrow Bold', 'Impact', system-ui, sans-serif",
  "--ror-font-body":
    "ui-rounded, 'SF Pro Rounded', 'Segoe UI', system-ui, -apple-system, sans-serif",
  "--ror-radius-cabinet": "36px",
  "--ror-radius-card": "24px",
  "--ror-shadow-cabinet":
    "0 40px 90px -30px rgb(0 0 0 / 0.9), inset 0 1px 0 rgb(255 255 255 / 0.14)",
  "--ror-shadow-inset":
    "inset 0 14px 24px -12px rgb(0 0 0 / 0.9), inset 0 -14px 24px -12px rgb(0 0 0 / 0.9)",
};

export const THEMES: Theme[] = [
  {
    id: "neon-arcade",
    name: "Neon Arcade",
    blurb: "Charcoal, burgundy and warm gold under neon light.",
    swatch: ["#1b1418", "#7d1030", "#e8c072"],
    tokens: {
      ...SHARED,
      "--ror-base": "18 15 18",
      "--ror-surface": "30 24 29",
      "--ror-surface-raised": "44 34 41",
      "--ror-panel": "88 16 42",
      "--ror-trim": "232 192 114",
      "--ror-trim-dim": "150 118 63",
      "--ror-chrome": "214 219 228",
      "--ror-chrome-dark": "108 116 128",
      "--ror-reel": "245 238 224",
      "--ror-reel-ink": "34 26 30",
      "--ror-accent": "226 43 62",
      "--ror-accent-soft": "255 122 134",
      "--ror-neon": "94 234 212",
      "--ror-neon-2": "192 132 252",
      "--ror-ink": "247 242 238",
      "--ror-ink-dim": "196 186 190",
      "--ror-ink-faint": "138 128 134",
      "--ror-danger": "248 113 113",
      "--ror-success": "74 222 128",
      "--ror-warn": "251 191 36",
    },
  },
  {
    id: "classic-vegas",
    name: "Classic Vegas",
    blurb: "Deep felt green, brass trim and playing-card red.",
    swatch: ["#0d1f16", "#123a26", "#d9a441"],
    tokens: {
      ...SHARED,
      "--ror-base": "9 22 16",
      "--ror-surface": "16 36 26",
      "--ror-surface-raised": "24 52 38",
      "--ror-panel": "18 58 38",
      "--ror-trim": "217 164 65",
      "--ror-trim-dim": "138 104 41",
      "--ror-chrome": "223 227 220",
      "--ror-chrome-dark": "112 122 112",
      "--ror-reel": "248 244 232",
      "--ror-reel-ink": "24 34 28",
      "--ror-accent": "203 45 45",
      "--ror-accent-soft": "247 128 128",
      "--ror-neon": "245 213 122",
      "--ror-neon-2": "126 217 156",
      "--ror-ink": "245 244 236",
      "--ror-ink-dim": "191 199 186",
      "--ror-ink-faint": "132 143 130",
      "--ror-danger": "239 106 106",
      "--ror-success": "86 214 130",
      "--ror-warn": "245 190 82",
    },
  },
  {
    id: "luxury-casino",
    name: "Luxury Casino",
    blurb: "Midnight navy, champagne gold and marble white.",
    swatch: ["#0b1020", "#182549", "#e6d3a3"],
    tokens: {
      ...SHARED,
      "--ror-base": "10 14 28",
      "--ror-surface": "18 25 46",
      "--ror-surface-raised": "28 38 68",
      "--ror-panel": "24 37 73",
      "--ror-trim": "230 211 163",
      "--ror-trim-dim": "150 136 100",
      "--ror-chrome": "228 232 240",
      "--ror-chrome-dark": "118 128 148",
      "--ror-reel": "250 248 242",
      "--ror-reel-ink": "20 26 44",
      "--ror-accent": "196 132 92",
      "--ror-accent-soft": "236 190 152",
      "--ror-neon": "148 197 255",
      "--ror-neon-2": "230 211 163",
      "--ror-ink": "246 247 252",
      "--ror-ink-dim": "195 203 220",
      "--ror-ink-faint": "134 145 168",
      "--ror-danger": "244 116 116",
      "--ror-success": "94 216 156",
      "--ror-warn": "246 199 106",
    },
  },
  {
    id: "retro-80s",
    name: "Retro 1980s",
    blurb: "Synthwave purple, hot magenta and electric cyan.",
    swatch: ["#150b2b", "#3b0f5e", "#ff3fa4"],
    tokens: {
      ...SHARED,
      "--ror-base": "18 9 38",
      "--ror-surface": "30 15 60",
      "--ror-surface-raised": "48 24 88",
      "--ror-panel": "59 15 94",
      "--ror-trim": "255 214 102",
      "--ror-trim-dim": "168 138 58",
      "--ror-chrome": "224 214 255",
      "--ror-chrome-dark": "116 104 168",
      "--ror-reel": "246 240 255",
      "--ror-reel-ink": "32 12 58",
      "--ror-accent": "255 63 164",
      "--ror-accent-soft": "255 150 208",
      "--ror-neon": "34 244 255",
      "--ror-neon-2": "255 63 164",
      "--ror-ink": "248 244 255",
      "--ror-ink-dim": "204 192 240",
      "--ror-ink-faint": "146 132 194",
      "--ror-danger": "255 110 148",
      "--ror-success": "88 240 200",
      "--ror-warn": "255 214 102",
    },
  },
  {
    id: "beach-bar",
    name: "Beach Bar",
    blurb: "Sunset coral, turquoise water and warm driftwood.",
    swatch: ["#132a33", "#1d4f5c", "#ffb347"],
    tokens: {
      ...SHARED,
      "--ror-base": "16 38 46",
      "--ror-surface": "22 54 64",
      "--ror-surface-raised": "31 74 86",
      "--ror-panel": "29 79 92",
      "--ror-trim": "255 179 71",
      "--ror-trim-dim": "168 118 47",
      "--ror-chrome": "224 238 240",
      "--ror-chrome-dark": "112 140 148",
      "--ror-reel": "252 246 234",
      "--ror-reel-ink": "22 46 54",
      "--ror-accent": "255 111 97",
      "--ror-accent-soft": "255 173 164",
      "--ror-neon": "94 234 212",
      "--ror-neon-2": "255 179 71",
      "--ror-ink": "246 250 250",
      "--ror-ink-dim": "192 214 216",
      "--ror-ink-faint": "132 160 164",
      "--ror-danger": "255 128 118",
      "--ror-success": "88 220 174",
      "--ror-warn": "255 196 92",
    },
  },
  {
    id: "pirate",
    name: "Pirate",
    blurb: "Weathered oak, deep sea black and doubloon gold.",
    swatch: ["#171310", "#3b2a1c", "#d4a13a"],
    tokens: {
      ...SHARED,
      "--ror-base": "20 16 12",
      "--ror-surface": "34 26 20",
      "--ror-surface-raised": "52 40 30",
      "--ror-panel": "59 42 28",
      "--ror-trim": "212 161 58",
      "--ror-trim-dim": "136 103 38",
      "--ror-chrome": "216 210 198",
      "--ror-chrome-dark": "110 104 92",
      "--ror-reel": "244 234 214",
      "--ror-reel-ink": "36 26 18",
      "--ror-accent": "180 58 42",
      "--ror-accent-soft": "230 138 118",
      "--ror-neon": "126 200 190",
      "--ror-neon-2": "212 161 58",
      "--ror-ink": "244 238 226",
      "--ror-ink-dim": "196 186 168",
      "--ror-ink-faint": "138 128 112",
      "--ror-danger": "230 118 100",
      "--ror-success": "126 200 140",
      "--ror-warn": "230 180 80",
    },
  },
  {
    id: "magic",
    name: "Magic",
    blurb: "Enchanted indigo, starlight silver and spell-green.",
    swatch: ["#0f0d24", "#241d52", "#a78bfa"],
    tokens: {
      ...SHARED,
      "--ror-base": "14 12 34",
      "--ror-surface": "24 20 56",
      "--ror-surface-raised": "38 31 84",
      "--ror-panel": "36 29 82",
      "--ror-trim": "196 181 253",
      "--ror-trim-dim": "126 116 168",
      "--ror-chrome": "226 228 248",
      "--ror-chrome-dark": "116 118 156",
      "--ror-reel": "246 245 255",
      "--ror-reel-ink": "26 22 54",
      "--ror-accent": "167 139 250",
      "--ror-accent-soft": "209 192 255",
      "--ror-neon": "110 231 183",
      "--ror-neon-2": "167 139 250",
      "--ror-ink": "246 246 255",
      "--ror-ink-dim": "198 198 232",
      "--ror-ink-faint": "138 138 178",
      "--ror-danger": "248 128 152",
      "--ror-success": "110 231 183",
      "--ror-warn": "252 211 118",
    },
  },
  {
    id: "disco",
    name: "Disco",
    blurb: "Mirrorball silver, hot pink and glitter gold.",
    swatch: ["#1a1020", "#4a1440", "#ff5fa2"],
    tokens: {
      ...SHARED,
      "--ror-base": "22 13 28",
      "--ror-surface": "38 20 48",
      "--ror-surface-raised": "58 28 70",
      "--ror-panel": "74 20 64",
      "--ror-trim": "255 209 102",
      "--ror-trim-dim": "168 138 68",
      "--ror-chrome": "232 232 240",
      "--ror-chrome-dark": "124 122 138",
      "--ror-reel": "250 244 250",
      "--ror-reel-ink": "36 16 44",
      "--ror-accent": "255 95 162",
      "--ror-accent-soft": "255 172 206",
      "--ror-neon": "120 240 255",
      "--ror-neon-2": "255 209 102",
      "--ror-ink": "250 246 252",
      "--ror-ink-dim": "206 196 216",
      "--ror-ink-faint": "148 138 160",
      "--ror-danger": "255 122 148",
      "--ror-success": "108 236 186",
      "--ror-warn": "255 209 102",
    },
  },
];

export const DEFAULT_THEME: ThemeId = "neon-arcade";

export function getTheme(id: ThemeId | string | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/** Serialise a theme's tokens into an inline `style` string for SSR. */
export function themeToCssText(theme: Theme): string {
  return Object.entries(theme.tokens)
    .map(([k, v]) => `${k}:${v};`)
    .join("");
}
