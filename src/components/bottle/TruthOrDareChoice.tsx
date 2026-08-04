"use client";

import { motion } from "framer-motion";
import type { ChallengeCategory } from "@/types/challenge";
import type { Player } from "@/types/player";
import { PlayerToken } from "@/components/players/PlayerToken";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export type TodChoice = "truth" | "dare" | "pass" | "mystery";

export const TOD_CATEGORIES: Record<TodChoice, ChallengeCategory[] | null> = {
  truth: ["truth", "icebreaker"],
  dare: ["dare", "performance"],
  pass: null,
  mystery: null,
};

const OPTIONS: {
  id: TodChoice;
  label: string;
  hint: string;
  emoji: string;
  tone: string;
}[] = [
  {
    id: "truth",
    label: "Truth",
    hint: "Answer honestly",
    emoji: "💬",
    tone: "border-neon/60 bg-neon/10 text-neon",
  },
  {
    id: "dare",
    label: "Dare",
    hint: "Do the thing",
    emoji: "🔥",
    tone: "border-accent/60 bg-accent/10 text-accent-soft",
  },
  {
    id: "mystery",
    label: "Mystery",
    hint: "Let the game decide",
    emoji: "🎲",
    tone: "border-[rgb(var(--ror-neon-2))]/60 bg-[rgb(var(--ror-neon-2))]/10 text-[rgb(var(--ror-neon-2))]",
  },
  {
    id: "pass",
    label: "Pass",
    hint: "No penalty, no explanation",
    emoji: "🤝",
    tone: "border-white/20 bg-white/5 text-ink-dim",
  },
];

export function TruthOrDareChoice({
  player,
  onChoose,
}: {
  player: Player;
  onChoose: (choice: TodChoice) => void;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="ror-panel w-full max-w-lg rounded-card p-5 text-center"
      data-testid="tod-choice"
    >
      <div className="flex flex-col items-center gap-2">
        <PlayerToken player={player} size="lg" highlighted />
        <h2 className="ror-display text-2xl text-ink">{player.name}</h2>
        <p className="text-sm text-ink-faint">Truth or dare?</p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            data-testid={`tod-${option.id}`}
            onClick={() => onChoose(option.id)}
            className={cn(
              "ror-tap flex flex-col items-center gap-1 rounded-2xl border p-4 transition-transform active:scale-[0.97]",
              option.tone,
            )}
          >
            <span aria-hidden className="text-2xl">
              {option.emoji}
            </span>
            <span className="ror-display text-lg">{option.label}</span>
            <span className="text-[0.65rem] text-ink-faint">{option.hint}</span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
