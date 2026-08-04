"use client";

import type { Player } from "@/types/player";
import { leaderboard } from "@/lib/game/scoring";
import { PlayerToken } from "@/components/players/PlayerToken";
import { cn } from "@/lib/cn";

export function Scoreboard({
  players,
  scores,
  eliminatedIds = [],
  compact,
  className,
}: {
  players: Player[];
  scores: Record<string, number>;
  eliminatedIds?: string[];
  compact?: boolean;
  className?: string;
}) {
  const rows = leaderboard(
    scores,
    players.map((p) => p.id),
  );

  return (
    <div className={cn("rounded-card border border-white/8 bg-white/[0.02] p-4", className)}>
      <h3 className="ror-display text-sm text-trim">Scoreboard</h3>
      <ol className="mt-3 space-y-2">
        {rows.map((row) => {
          const player = players.find((p) => p.id === row.playerId);
          if (!player) return null;
          const out = eliminatedIds.includes(player.id);
          return (
            <li key={row.playerId} className="flex items-center gap-3">
              <span
                className={cn(
                  "ror-display w-6 shrink-0 text-center text-sm",
                  row.rank === 1 ? "text-trim" : "text-ink-faint",
                )}
              >
                {row.rank}
              </span>
              <PlayerToken player={player} size={compact ? "xs" : "sm"} dimmed={out} />
              <span className="min-w-0 flex-1 truncate text-sm text-ink">
                {player.name}
                {out ? (
                  <span className="ml-2 text-[0.6rem] uppercase tracking-widest text-danger">
                    Out
                  </span>
                ) : null}
              </span>
              <span className="ror-display tabular-nums text-lg text-ink">
                {row.points}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
