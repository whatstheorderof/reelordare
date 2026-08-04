export type BottleCosmetic = {
  id: string;
  name: string;
  emoji: string;
  /** Body colour token or literal used by the SVG bottle. */
  body: string;
  neck: string;
  highlight: string;
};

/** The traditional glass bottle is always the default. */
export const BOTTLE_COSMETICS: BottleCosmetic[] = [
  {
    id: "glass",
    name: "Glass Bottle",
    emoji: "🍾",
    body: "#3F7A52",
    neck: "#2E5C3E",
    highlight: "#BFE6CB",
  },
  {
    id: "champagne",
    name: "Champagne",
    emoji: "🥂",
    body: "#2B3A2F",
    neck: "#C9A227",
    highlight: "#F3E3A5",
  },
  {
    id: "neon",
    name: "Neon Bottle",
    emoji: "💠",
    body: "#0F172A",
    neck: "#5EEAD4",
    highlight: "#B7FFF3",
  },
  {
    id: "potion",
    name: "Potion",
    emoji: "🧪",
    body: "#7C3AED",
    neck: "#4C1D95",
    highlight: "#DDD6FE",
  },
  {
    id: "microphone",
    name: "Microphone",
    emoji: "🎤",
    body: "#3F3F46",
    neck: "#71717A",
    highlight: "#E4E4E7",
  },
  {
    id: "lipstick",
    name: "Lipstick",
    emoji: "💄",
    body: "#BE123C",
    neck: "#E5C07B",
    highlight: "#FDA4AF",
  },
  {
    id: "wand",
    name: "Magic Wand",
    emoji: "🪄",
    body: "#1F2937",
    neck: "#F5F5F4",
    highlight: "#FDE68A",
  },
  {
    id: "disco",
    name: "Disco Pointer",
    emoji: "🪩",
    body: "#94A3B8",
    neck: "#CBD5E1",
    highlight: "#F8FAFC",
  },
  {
    id: "rocket",
    name: "Rocket",
    emoji: "🚀",
    body: "#E2E8F0",
    neck: "#DC2626",
    highlight: "#FEF3C7",
  },
];

export function bottleCosmetic(id: string): BottleCosmetic {
  return BOTTLE_COSMETICS.find((b) => b.id === id) ?? BOTTLE_COSMETICS[0];
}
