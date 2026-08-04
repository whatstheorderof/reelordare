import type { GameFormat, GameMode } from "@/types/game";

export type ModeCard = {
  id: string;
  title: string;
  description: string;
  players: string;
  duration: string;
  emoji: string;
  href: string;
  mode: GameMode;
  format: GameFormat;
  audience: "standard" | "adult";
  accent: "accent" | "neon" | "trim" | "neon-2";
  featured?: boolean;
};

export const MODE_CARDS: ModeCard[] = [
  {
    id: "reels",
    title: "Reel Mode",
    description: "Let the machine choose who plays and what happens.",
    players: "2–8 players",
    duration: "10–30 minutes",
    emoji: "🎰",
    href: "/setup?mode=reels",
    mode: "reels",
    format: "quick",
    audience: "standard",
    accent: "accent",
  },
  {
    id: "bottle",
    title: "Spin the Bottle",
    description: "The classic. Sit in a circle and let the bottle decide.",
    players: "2–8 players",
    duration: "10–25 minutes",
    emoji: "🍾",
    href: "/setup?mode=bottle",
    mode: "bottle",
    format: "quick",
    audience: "standard",
    accent: "neon",
  },
  {
    id: "hybrid",
    title: "Bottle + Reels",
    description:
      "The bottle picks the player, the machine picks their fate. The signature mode.",
    players: "3–8 players",
    duration: "15–35 minutes",
    emoji: "✨",
    href: "/setup?mode=hybrid",
    mode: "hybrid",
    format: "quick",
    audience: "standard",
    accent: "trim",
    featured: true,
  },
  {
    id: "group",
    title: "Group Party",
    description: "Solo, pairs, teams and whole-group rounds in one session.",
    players: "3–8 players",
    duration: "25–45 minutes",
    emoji: "🎪",
    href: "/setup?mode=group",
    mode: "group",
    format: "full",
    audience: "standard",
    accent: "neon-2",
  },
  {
    id: "quick",
    title: "Quick Game",
    description: "Ten fast rounds. Perfect when you only have a few minutes.",
    players: "2–8 players",
    duration: "10–15 minutes",
    emoji: "⚡",
    href: "/setup?mode=reels&format=quick",
    mode: "reels",
    format: "quick",
    audience: "standard",
    accent: "accent",
  },
  {
    id: "custom",
    title: "Custom Game",
    description: "Choose the rounds, categories, intensity and rules yourself.",
    players: "2–8 players",
    duration: "You decide",
    emoji: "🎛️",
    href: "/setup?mode=group&format=custom",
    mode: "group",
    format: "custom",
    audience: "standard",
    accent: "neon",
  },
  {
    id: "after-dark",
    title: "After Dark",
    description: "18+ only. Separate packs, separate rules, always skippable.",
    players: "2–8 players",
    duration: "15–45 minutes",
    emoji: "🌙",
    href: "/after-dark",
    mode: "hybrid",
    format: "quick",
    audience: "adult",
    accent: "accent",
  },
];

export const FORMAT_CARDS: {
  id: GameFormat;
  title: string;
  description: string;
  detail: string;
}[] = [
  {
    id: "quick",
    title: "Quick Game",
    description: "10 rounds",
    detail: "About 10–15 minutes. A balanced mix of round types.",
  },
  {
    id: "full",
    title: "Full Party",
    description: "25 rounds",
    detail: "About 30–45 minutes. Intensity builds as the night goes on.",
  },
  {
    id: "endless",
    title: "Endless",
    description: "No limit",
    detail: "Keeps going until you end the session.",
  },
  {
    id: "elimination",
    title: "Elimination",
    description: "Last one standing",
    detail: "Players drop out on elimination rounds until one remains.",
  },
  {
    id: "custom",
    title: "Custom",
    description: "Your rules",
    detail: "Set the rounds, categories, intensity and everything else.",
  },
];
