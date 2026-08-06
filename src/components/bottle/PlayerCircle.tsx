"use client";

import type { Player } from "@/types/player";
import { PlayerToken, type TokenSize } from "@/components/players/PlayerToken";
import { cn } from "@/lib/cn";

/**
 * Seat angles around the circle. Zero degrees points straight up (12 o'clock),
 * matching the bottle's resting orientation.
 */
export function seatAngles(count: number): number[] {
  if (count <= 0) return [];
  // Two players sit opposite each other; everyone else spreads evenly.
  if (count === 2) return [0, 180];
  return Array.from({ length: count }, (_, i) => (360 / count) * i);
}

export function angleForPlayer(players: Player[], playerId: string): number {
  const index = players.findIndex((p) => p.id === playerId);
  if (index === -1) return 0;
  return seatAngles(players.length)[index] ?? 0;
}

const TOKEN_SIZE: Record<number, TokenSize> = {
  2: "xl",
  3: "xl",
  4: "lg",
  5: "lg",
  6: "lg",
  7: "md",
  8: "md",
};

export function PlayerCircle({
  players,
  radius,
  activeId,
  selectedIds = [],
  eliminatedIds = [],
  children,
  className,
}: {
  players: Player[];
  radius: number;
  activeId?: string | null;
  selectedIds?: string[];
  eliminatedIds?: string[];
  children?: React.ReactNode;
  className?: string;
}) {
  const angles = seatAngles(players.length);
  const size = TOKEN_SIZE[players.length] ?? "md";
  const diameter = radius * 2;

  return (
    <div
      className={cn("relative mx-auto", className)}
      style={{ width: diameter, height: diameter }}
    >
      {/* Table surface */}
      <div
        aria-hidden
        className="absolute inset-[14%] rounded-full border border-trim/25"
        style={{
          background:
            "radial-gradient(circle at 50% 34%, rgb(var(--ror-surface-raised)) 0%, rgb(var(--ror-surface)) 58%, rgb(var(--ror-base)) 100%)",
          boxShadow:
            "inset 0 0 60px rgb(0 0 0 / 0.7), 0 26px 60px -26px rgb(0 0 0 / 0.9)",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-[22%] rounded-full border border-trim/10"
      />

      {/* Centre content: the bottle */}
      <div className="absolute inset-0 grid place-items-center">{children}</div>

      {/* Seats */}
      {players.map((player, i) => {
        const angle = angles[i];
        const rad = ((angle - 90) * Math.PI) / 180;
        const x = radius + Math.cos(rad) * radius * 0.86;
        const y = radius + Math.sin(rad) * radius * 0.86;

        return (
          <div
            key={player.id}
            className="absolute -translate-x-1/2 -translate-y-1/2"
            style={{ left: x, top: y }}
            data-testid={`seat-${player.id}`}
          >
            <PlayerToken
              player={player}
              size={size}
              showName
              highlighted={selectedIds.includes(player.id)}
              dimmed={eliminatedIds.includes(player.id)}
              badge={
                activeId === player.id ? (
                  <span
                    aria-hidden
                    className="absolute -top-1 -left-1 grid h-5 w-5 place-items-center rounded-full bg-neon text-[0.6rem] text-on-neon"
                    title="Spinner"
                  >
                    ⟳
                  </span>
                ) : undefined
              }
            />
          </div>
        );
      })}
    </div>
  );
}
