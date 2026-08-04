import type { Modifier, WildcardEffect } from "@/types/game";

export const MODIFIERS: Modifier[] = [
  {
    id: "no-laughing",
    label: "No laughing",
    description: "Crack a smile and the round goes to the other side.",
  },
  {
    id: "thirty-seconds",
    label: "30 seconds",
    description: "Finish it before the timer runs out.",
    durationSeconds: 30,
  },
  {
    id: "sixty-seconds",
    label: "60 seconds",
    description: "You have a full minute.",
    durationSeconds: 60,
  },
  {
    id: "eyes-closed",
    label: "Eyes closed",
    description: "Do the whole thing without peeking.",
  },
  {
    id: "silent",
    label: "No talking",
    description: "Gestures only — not a single word.",
  },
  {
    id: "double-points",
    label: "Double points",
    description: "Worth twice the usual score.",
    scoreBonus: 1,
  },
  {
    id: "in-an-accent",
    label: "In an accent",
    description: "Pick an accent and commit to it.",
  },
  {
    id: "audience-choice",
    label: "Audience choice",
    description: "The group decides if it counted.",
  },
  {
    id: "standing-on-one-leg",
    label: "One leg only",
    description: "Keep one foot off the floor the whole time.",
  },
  {
    id: "slow-motion",
    label: "Slow motion",
    description: "Every movement at quarter speed.",
  },
  {
    id: "backwards",
    label: "Backwards",
    description: "Do it in reverse order.",
  },
  {
    id: "no-modifier",
    label: "Straight up",
    description: "No twist. Just do it.",
  },
];

export const WILDCARDS: {
  effect: WildcardEffect;
  label: string;
  description: string;
}[] = [
  {
    effect: "reverse-order",
    label: "Reverse Order",
    description: "Turn order flips for the rest of the game.",
  },
  {
    effect: "everyone-joins",
    label: "Everyone Joins",
    description: "The whole group takes on this challenge together.",
  },
  {
    effect: "double-challenge",
    label: "Double Challenge",
    description: "Two challenges back to back. Both count.",
  },
  {
    effect: "swap-players",
    label: "Swap Players",
    description: "The chosen players hand the challenge to two others.",
  },
  {
    effect: "choose-opponent",
    label: "Choose Your Opponent",
    description: "The selected player picks who they go up against.",
  },
  {
    effect: "reroll",
    label: "Free Reroll",
    description: "Spin again. No penalty.",
  },
  {
    effect: "team-switch",
    label: "Team Switch",
    description: "Teams are reshuffled before the next team round.",
  },
];

export function modifierById(id: string): Modifier | undefined {
  return MODIFIERS.find((m) => m.id === id);
}
