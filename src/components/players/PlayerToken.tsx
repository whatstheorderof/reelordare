"use client";

import { motion } from "framer-motion";
import type { Player } from "@/types/player";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TokenSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZES: Record<TokenSize, string> = {
  xs: "h-8 w-8 text-[0.6rem]",
  sm: "h-11 w-11 text-xs",
  md: "h-14 w-14 text-sm",
  lg: "h-20 w-20 text-lg",
  xl: "h-28 w-28 text-2xl",
};

export function PlayerToken({
  player,
  size = "md",
  highlighted,
  dimmed,
  showName,
  badge,
  className,
}: {
  player: Player;
  size?: TokenSize;
  highlighted?: boolean;
  dimmed?: boolean;
  showName?: boolean;
  badge?: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const inactive = !player.isActive;

  return (
    <div className={cn("flex flex-col items-center gap-1.5", className)}>
      <motion.div
        animate={
          highlighted && !reduced
            ? { scale: [1, 1.09, 1] }
            : { scale: highlighted ? 1.06 : 1 }
        }
        transition={{
          duration: 1.4,
          repeat: highlighted && !reduced ? Infinity : 0,
          ease: "easeInOut",
        }}
        className={cn(
          "relative grid place-items-center rounded-full border-2 font-bold uppercase",
          SIZES[size],
          (dimmed || inactive) && "opacity-35 grayscale",
        )}
        style={{
          borderColor: player.colour,
          backgroundColor: `${player.colour}22`,
          color: player.colour,
          boxShadow: highlighted
            ? `0 0 0 3px ${player.colour}44, 0 0 26px ${player.colour}88`
            : undefined,
        }}
      >
        {player.avatarType === "uploaded" && player.avatarValue ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={player.avatarValue}
            alt=""
            className="h-full w-full rounded-full object-cover"
          />
        ) : player.avatarType === "emoji" ? (
          <span aria-hidden className="text-[1.6em] leading-none">
            {player.avatarValue}
          </span>
        ) : (
          <span aria-hidden>{player.avatarValue}</span>
        )}

        {/* Selection state is never conveyed by colour alone. */}
        {highlighted ? (
          <span
            aria-hidden
            className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-trim text-[0.6rem] text-on-trim"
          >
            ★
          </span>
        ) : null}

        {inactive ? (
          <span
            aria-hidden
            className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-ink-faint text-[0.6rem] text-surface"
          >
            ⏸
          </span>
        ) : null}

        {badge}
      </motion.div>

      {showName ? (
        <span
          className={cn(
            "max-w-[7rem] truncate text-center text-xs font-semibold",
            highlighted ? "text-ink" : "text-ink-dim",
          )}
        >
          {player.name}
          {inactive ? (
            <span className="ml-1 text-[0.6rem] text-ink-faint">(out)</span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

/** Horizontal roster strip used on mobile game screens. */
export function PlayerStrip({
  players,
  highlightIds = [],
  eliminatedIds = [],
  className,
}: {
  players: Player[];
  highlightIds?: string[];
  eliminatedIds?: string[];
  className?: string;
}) {
  return (
    <div
      className={cn("ror-scroll-x flex gap-3 pb-1", className)}
      role="list"
      aria-label="Players"
    >
      {players.map((p) => (
        <div key={p.id} role="listitem" className="shrink-0">
          <PlayerToken
            player={p}
            size="sm"
            showName
            highlighted={highlightIds.includes(p.id)}
            dimmed={eliminatedIds.includes(p.id)}
          />
        </div>
      ))}
    </div>
  );
}
