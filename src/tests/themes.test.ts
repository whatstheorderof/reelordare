import { describe, expect, it } from "vitest";
import {
  THEMES,
  DARK_THEMES,
  LIGHT_THEMES,
  getTheme,
  themeToCssText,
} from "@/data/themes/themes";

type Rgb = [number, number, number];

function parse(token: string): Rgb {
  const parts = token.trim().split(/\s+/).map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    throw new Error(`Not an RGB triplet: "${token}"`);
  }
  return parts as Rgb;
}

/** Relative luminance per WCAG 2.1. */
function luminance([r, g, b]: Rgb): number {
  const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const REQUIRED_TOKENS = [
  "--ror-base",
  "--ror-surface",
  "--ror-surface-raised",
  "--ror-panel",
  "--ror-trim",
  "--ror-trim-dim",
  "--ror-chrome",
  "--ror-chrome-dark",
  "--ror-reel",
  "--ror-reel-ink",
  "--ror-accent",
  "--ror-accent-soft",
  "--ror-neon",
  "--ror-neon-2",
  "--ror-ink",
  "--ror-ink-dim",
  "--ror-ink-faint",
  "--ror-danger",
  "--ror-success",
  "--ror-warn",
  "--ror-veil",
  "--ror-field",
  "--ror-well",
  "--ror-on-trim",
  "--ror-on-neon",
  "--ror-on-accent",
];

const NON_COLOUR_TOKENS = [
  "--ror-font-display",
  "--ror-font-body",
  "--ror-radius-cabinet",
  "--ror-radius-card",
  "--ror-shadow-cabinet",
  "--ror-shadow-inset",
];

describe("theme tokens", () => {
  it("ships both dark and light options", () => {
    expect(DARK_THEMES.length).toBeGreaterThanOrEqual(8);
    expect(LIGHT_THEMES.length).toBeGreaterThanOrEqual(3);
    expect(DARK_THEMES.length + LIGHT_THEMES.length).toBe(THEMES.length);
  });

  it("uses unique ids", () => {
    const ids = THEMES.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(THEMES.map((t) => [t.id, t] as const))(
    "%s defines every token",
    (_id, theme) => {
      for (const token of [...REQUIRED_TOKENS, ...NON_COLOUR_TOKENS]) {
        expect(theme.tokens[token], `${theme.id} is missing ${token}`).toBeDefined();
      }
    },
  );

  it.each(THEMES.map((t) => [t.id, t] as const))(
    "%s uses valid RGB triplets",
    (_id, theme) => {
      for (const token of REQUIRED_TOKENS) {
        const rgb = parse(theme.tokens[token]);
        for (const channel of rgb) {
          expect(channel).toBeGreaterThanOrEqual(0);
          expect(channel).toBeLessThanOrEqual(255);
        }
      }
    },
  );
});

describe("theme contrast (WCAG 2.1)", () => {
  const pairs: {
    name: string;
    fg: string;
    bg: string;
    /** 4.5 for body text, 3 for large/bold display text and UI chrome. */
    min: number;
  }[] = [
    { name: "body text on base", fg: "--ror-ink", bg: "--ror-base", min: 4.5 },
    { name: "body text on surface", fg: "--ror-ink", bg: "--ror-surface", min: 4.5 },
    { name: "secondary text on surface", fg: "--ror-ink-dim", bg: "--ror-surface", min: 4.5 },
    { name: "muted text on surface", fg: "--ror-ink-faint", bg: "--ror-surface", min: 3 },
    { name: "trim heading on surface", fg: "--ror-trim", bg: "--ror-surface", min: 3 },
    { name: "trim heading on panel", fg: "--ror-trim", bg: "--ror-panel", min: 3 },
    { name: "neon text on surface", fg: "--ror-neon", bg: "--ror-surface", min: 3 },
    { name: "danger text on surface", fg: "--ror-danger", bg: "--ror-surface", min: 3 },
    { name: "reel text on reel face", fg: "--ror-reel-ink", bg: "--ror-reel", min: 4.5 },
    { name: "label on trim fill", fg: "--ror-on-trim", bg: "--ror-trim", min: 4.5 },
    { name: "label on neon fill", fg: "--ror-on-neon", bg: "--ror-neon", min: 4.5 },
    { name: "label on accent fill", fg: "--ror-on-accent", bg: "--ror-accent", min: 3 },
    { name: "input text on field", fg: "--ror-ink", bg: "--ror-field", min: 4.5 },
    { name: "text on well", fg: "--ror-ink", bg: "--ror-well", min: 4.5 },
    // Not a text pair — this is a design guard so the reel window reads as
    // recessed rather than merging into the cabinet.
    { name: "reel face against its well", fg: "--ror-reel", bg: "--ror-well", min: 1.3 },
  ];

  for (const theme of THEMES) {
    for (const pair of pairs) {
      it(`${theme.id}: ${pair.name} meets ${pair.min}:1`, () => {
        const ratio = contrast(
          parse(theme.tokens[pair.fg]),
          parse(theme.tokens[pair.bg]),
        );
        expect(
          Number(ratio.toFixed(2)),
          `${theme.id} ${pair.fg} on ${pair.bg} is ${ratio.toFixed(2)}:1`,
        ).toBeGreaterThanOrEqual(pair.min);
      });
    }
  }

  it("light themes really are light and dark themes really are dark", () => {
    for (const theme of THEMES) {
      const base = luminance(parse(theme.tokens["--ror-base"]));
      if (theme.scheme === "light") expect(base).toBeGreaterThan(0.5);
      else expect(base).toBeLessThan(0.15);
    }
  });

  it("veil flips with the scheme so hairlines stay visible", () => {
    for (const theme of THEMES) {
      const veil = parse(theme.tokens["--ror-veil"]);
      const expected = theme.scheme === "light" ? [0, 0, 0] : [255, 255, 255];
      expect(veil).toEqual(expected);
    }
  });
});

describe("theme helpers", () => {
  it("falls back to the first theme for an unknown id", () => {
    expect(getTheme("nope").id).toBe(THEMES[0].id);
    expect(getTheme(undefined).id).toBe(THEMES[0].id);
  });

  it("resolves a known id", () => {
    expect(getTheme("candy-club").name).toBe("Candy Club");
  });

  it("serialises tokens to CSS text", () => {
    const css = themeToCssText(THEMES[0]);
    expect(css).toContain("--ror-base:");
    expect(css.endsWith(";")).toBe(true);
  });
});
