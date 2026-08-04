import type { Modifier, RoundOutcome, RoundType } from "@/types/game";

export type ScoreInput = {
  roundType: RoundType;
  outcome: RoundOutcome;
  playerIds: string[];
  /** For versus/team rounds: who the host marked as the winner. */
  winnerIds?: string[];
  modifier?: Modifier | null;
  scoringEnabled: boolean;
};

/**
 * Points are only ever added. Skipping is free — never a deduction, never a
 * penalty of any kind.
 */
export function scoreRound(input: ScoreInput): Record<string, number> {
  const out: Record<string, number> = {};
  if (!input.scoringEnabled) return out;
  if (input.outcome !== "completed") return out;

  const bonus = input.modifier?.scoreBonus ?? 0;

  if (
    (input.roundType === "versus" || input.roundType === "team") &&
    input.winnerIds &&
    input.winnerIds.length > 0
  ) {
    for (const id of input.winnerIds) {
      out[id] = (input.roundType === "team" ? 1 : 2) + bonus;
    }
    return out;
  }

  for (const id of input.playerIds) {
    out[id] = 1 + bonus;
  }
  return out;
}

export function applyScores(
  scores: Record<string, number>,
  awarded: Record<string, number>,
): Record<string, number> {
  const next = { ...scores };
  for (const [id, points] of Object.entries(awarded)) {
    next[id] = (next[id] ?? 0) + points;
  }
  return next;
}

export type LeaderboardRow = {
  playerId: string;
  points: number;
  rank: number;
};

export function leaderboard(
  scores: Record<string, number>,
  playerIds: string[],
): LeaderboardRow[] {
  const rows = playerIds
    .map((playerId) => ({ playerId, points: scores[playerId] ?? 0, rank: 0 }))
    .sort((a, b) => b.points - a.points);

  let rank = 0;
  let lastPoints: number | null = null;
  rows.forEach((row, index) => {
    if (row.points !== lastPoints) {
      rank = index + 1;
      lastPoints = row.points;
    }
    row.rank = rank;
  });

  return rows;
}
