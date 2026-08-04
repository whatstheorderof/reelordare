import type { Player } from "@/types/player";
import type { Rng } from "./seeded-random";
import { activePlayers } from "./fairness";

export type TeamSplit = {
  a: string[];
  b: string[];
  /** Stable key used to avoid producing the same split twice in a row. */
  key: string;
};

export function splitKey(a: string[], b: string[]): string {
  const sa = [...a].sort().join(",");
  const sb = [...b].sort().join(",");
  return [sa, sb].sort().join("::");
}

/**
 * Deterministically splits the active players into two balanced teams.
 *
 * Sizes differ by at most one. Up to a handful of attempts are made to avoid
 * reproducing a recent split so consecutive team rounds feel different.
 */
export function splitTeams(
  players: Player[],
  rng: Rng,
  options: {
    eliminatedIds?: string[];
    recentSplitKeys?: string[];
    attempts?: number;
  } = {},
): TeamSplit {
  const pool = activePlayers(players, options.eliminatedIds ?? []);
  if (pool.length < 2) {
    throw new Error("Team rounds need at least two active players.");
  }

  const recent = new Set(options.recentSplitKeys ?? []);
  const attempts = options.attempts ?? 6;

  let fallback: TeamSplit | null = null;

  for (let i = 0; i < attempts; i++) {
    const shuffled = rng.shuffle(pool);
    const half = Math.ceil(shuffled.length / 2);
    const a = shuffled.slice(0, half).map((p) => p.id);
    const b = shuffled.slice(half).map((p) => p.id);
    const key = splitKey(a, b);
    const candidate: TeamSplit = { a, b, key };
    if (!fallback) fallback = candidate;
    if (!recent.has(key)) return candidate;
  }

  return fallback!;
}

export function teamNames(): [string, string] {
  return ["Team Gold", "Team Neon"];
}

/** Human-readable team roster, e.g. "Maya, Alex & Sam". */
export function describeTeam(ids: string[], players: Player[]): string {
  const names = ids
    .map((id) => players.find((p) => p.id === id)?.name)
    .filter((n): n is string => Boolean(n));
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}
