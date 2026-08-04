export type AvatarType = "initials" | "emoji" | "uploaded";

export type PlayerPreferences = {
  physicalContactAllowed: boolean;
  romanticChallengesAllowed: boolean;
  drinkingPromptsAllowed: boolean;
  personalQuestionsAllowed: boolean;
  canBePairedWithAnyone: boolean;
};

export type Player = {
  id: string;
  name: string;
  avatarType: AvatarType;
  /** Initials, an emoji glyph, or a data URL for an uploaded image. */
  avatarValue: string;
  colour: string;
  isActive: boolean;
  selectionCount: number;
  lastSelectedRound: number | null;
  skipTokensUsed: number;
  /** Player ids this player should never be paired with. */
  exclusions: string[];
  preferences: PlayerPreferences;
};

export const DEFAULT_PREFERENCES: PlayerPreferences = {
  physicalContactAllowed: true,
  romanticChallengesAllowed: true,
  drinkingPromptsAllowed: false,
  personalQuestionsAllowed: true,
  canBePairedWithAnyone: true,
};

/** Distinct, high-contrast token colours assigned in order. */
export const PLAYER_COLOURS = [
  "#F43F5E",
  "#38BDF8",
  "#FACC15",
  "#4ADE80",
  "#C084FC",
  "#FB923C",
  "#2DD4BF",
  "#F472B6",
] as const;

export const AVATAR_EMOJI = [
  "🎲",
  "🍀",
  "🔥",
  "⚡",
  "🌙",
  "🦊",
  "🐙",
  "🦄",
  "🐝",
  "🌵",
  "🍒",
  "🍕",
  "🎸",
  "🚀",
  "👑",
  "💎",
  "🎭",
  "🛸",
  "🐺",
  "🦖",
  "🌊",
  "🪩",
  "🎯",
  "🧿",
] as const;

export function initialsFor(name: string): string {
  const clean = name.trim();
  if (!clean) return "?";
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
