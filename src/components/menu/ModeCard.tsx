"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { ModeCard as ModeCardType } from "@/data/modes";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAudio } from "@/hooks/useAudio";

const ACCENT_RING: Record<ModeCardType["accent"], string> = {
  accent: "hover:border-accent/70 focus-visible:border-accent/70",
  neon: "hover:border-neon/70 focus-visible:border-neon/70",
  trim: "hover:border-trim/80 focus-visible:border-trim/80",
  "neon-2": "hover:border-[rgb(var(--ror-neon-2))]/70",
};

const ACCENT_GLOW: Record<ModeCardType["accent"], string> = {
  accent: "from-accent/25",
  neon: "from-neon/25",
  trim: "from-trim/25",
  "neon-2": "from-[rgb(var(--ror-neon-2))]/25",
};

export function ModeCard({ card, index }: { card: ModeCardType; index: number }) {
  const reduced = useReducedMotion();
  const { play } = useAudio();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: reduced ? 0 : index * 0.05, duration: 0.45 }}
    >
      <Link
        href={card.href}
        data-testid={`mode-card-${card.id}`}
        onMouseEnter={() => play("menu-move")}
        className={cn(
          "group relative flex h-full flex-col overflow-hidden rounded-card border border-trim/20 bg-surface/80 p-5 transition-all duration-200",
          "hover:-translate-y-1 hover:shadow-card",
          ACCENT_RING[card.accent],
          card.featured && "sm:col-span-2 border-trim/50",
        )}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br to-transparent opacity-70 blur-2xl transition-opacity group-hover:opacity-100",
            ACCENT_GLOW[card.accent],
          )}
        />

        {card.featured ? (
          <span className="mb-3 w-fit rounded-pill bg-trim/20 px-3 py-1 text-[0.6rem] uppercase tracking-[0.24em] text-trim">
            Signature Mode
          </span>
        ) : null}

        <span
          aria-hidden
          className={cn(
            "text-4xl transition-transform duration-300",
            !reduced && "group-hover:scale-110 group-hover:-rotate-6",
          )}
        >
          {card.emoji}
        </span>

        <h3 className="ror-display mt-3 text-xl text-ink sm:text-2xl">
          {card.title}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-dim">
          {card.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] uppercase tracking-[0.14em] text-ink-faint">
          <span>{card.players}</span>
          <span>{card.duration}</span>
        </div>
      </Link>
    </motion.div>
  );
}
