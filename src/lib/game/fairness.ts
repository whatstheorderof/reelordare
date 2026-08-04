import type { Player } from "@/types/player";

/**
 * Weighted-fairness helpers.
 *
 * These reduce the odds of the same person being picked twice in a row and
 * even out selections across a session. They do NOT guarantee equal turns —
 * results stay genuinely unpredictable and the UI never claims otherwise.
 */

export const PAIRING_HISTORY_WINDOW = 8;

export function pairKey(a: string, b: string): string {
  return [a, b].sort().join("|");
}

export type WeightContext = {
  currentRound: number;
  /** Most recent pairing keys, newest last. */
  pairingHistory?: string[];
  /** When false, everything is weighted equally (pure random). */
  fairnessAssist?: boolean;
};

/**
 * Base fairness weight for a single player.
 *
 *   baseWeight               = 1
 *   recentSelectionPenalty   = 0.2 when picked in the previous round
 *   selectionBalance         = 1 / max(1, selectionCount)
 */
export function playerWeight(player: Player, ctx: WeightContext): number {
  if (ctx.fairnessAssist === false) return 1;

  const baseWeight = 1;

  const recentSelectionPenalty =
    player.lastSelectedRound !== null &&
    player.lastSelectedRound === ctx.currentRound - 1
      ? 0.2
      : 1;

  const selectionBalance = 1 / Math.max(1, player.selectionCount);

  return baseWeight * recentSelectionPenalty * selectionBalance;
}

/**
 * Additional penalty applied to a candidate partner based on how recently
 * this exact pairing occurred. Most recent repeat is penalised hardest.
 */
export function pairingPenalty(
  aId: string,
  bId: string,
  pairingHistory: string[] = [],
): number {
  const key = pairKey(aId, bId);
  const window = pairingHistory.slice(-PAIRING_HISTORY_WINDOW);
  const lastIndex = window.lastIndexOf(key);
  if (lastIndex === -1) return 1;

  // recency: 1 for the oldest entry in the window, ~0 for the newest
  const recency = (lastIndex + 1) / window.length;
  const occurrences = window.filter((k) => k === key).length;

  const recencyPenalty = 1 - 0.85 * recency; // 0.15 … 1
  const repeatPenalty = 1 / (1 + occurrences); // 0.5, 0.33, 0.25 …

  return Math.max(0.05, recencyPenalty * repeatPenalty);
}

/** Normalises weights so they sum to 1. Returns a uniform spread if all zero. */
export function normalise(weights: number[]): number[] {
  const safe = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
  const total = safe.reduce((a, b) => a + b, 0);
  if (total <= 0) return weights.map(() => 1 / Math.max(1, weights.length));
  return safe.map((w) => w / total);
}

/** Players eligible to be selected at all. */
export function activePlayers(
  players: Player[],
  eliminatedIds: string[] = [],
): Player[] {
  return players.filter((p) => p.isActive && !eliminatedIds.includes(p.id));
}
