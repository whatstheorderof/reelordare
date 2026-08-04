import type { Player } from "@/types/player";
import type { Rng } from "./seeded-random";
import {
  activePlayers,
  normalise,
  pairKey,
  pairingPenalty,
  playerWeight,
  type WeightContext,
} from "./fairness";

export type SelectionOptions = WeightContext & {
  /** Ids that must not be selected (e.g. the current spinner). */
  excludeIds?: string[];
  /** Ids removed from play in elimination formats. */
  eliminatedIds?: string[];
  /** Honour per-player exclusion lists when pairing. */
  respectExclusions?: boolean;
  /** Require both players to allow being paired with anyone. */
  couplesOnly?: boolean;
};

export class SelectionError extends Error {
  readonly code: string;
  readonly hint: string;

  constructor(code: string, message: string, hint: string) {
    super(message);
    this.name = "SelectionError";
    this.code = code;
    this.hint = hint;
  }
}

function candidatePool(
  players: Player[],
  options: SelectionOptions,
): Player[] {
  const exclude = new Set(options.excludeIds ?? []);
  return activePlayers(players, options.eliminatedIds ?? []).filter(
    (p) => !exclude.has(p.id),
  );
}

/** Weighted single-player selection. */
export function selectPlayer(
  players: Player[],
  rng: Rng,
  options: SelectionOptions,
): Player {
  const pool = candidatePool(players, options);
  if (pool.length === 0) {
    throw new SelectionError(
      "NO_CANDIDATES",
      "No player could be selected.",
      "Re-activate a player or remove an exclusion, then spin again.",
    );
  }
  const weights = normalise(pool.map((p) => playerWeight(p, options)));
  return rng.weighted(pool, weights);
}

export type PairSelection = { first: Player; second: Player };

/**
 * Weighted pair selection.
 *
 * 1. Select player one.
 * 2. Remove player one from the pool.
 * 3. Remove excluded pairings.
 * 4. Apply pairing-history penalties.
 * 5. Select player two.
 */
export function selectPair(
  players: Player[],
  rng: Rng,
  options: SelectionOptions,
): PairSelection {
  const pool = candidatePool(players, options);
  if (pool.length < 2) {
    throw new SelectionError(
      "NOT_ENOUGH_PLAYERS",
      "A pair round needs at least two available players.",
      "Add a player, re-activate someone, or switch to a solo round.",
    );
  }

  const respect = options.respectExclusions !== false;

  // Prefer a first pick that actually has a legal partner.
  const viableFirsts = pool.filter(
    (p) => partnerPool(p, pool, options, respect).length > 0,
  );
  if (viableFirsts.length === 0) {
    throw new SelectionError(
      "NO_COMPATIBLE_PAIR",
      "No compatible pair could be selected with the current preferences.",
      "Change the pairing settings or choose a solo round.",
    );
  }

  const firstWeights = normalise(
    viableFirsts.map((p) => playerWeight(p, options)),
  );
  const first = rng.weighted(viableFirsts, firstWeights);

  const partners = partnerPool(first, pool, options, respect);
  const partnerWeights = normalise(
    partners.map(
      (p) =>
        playerWeight(p, options) *
        pairingPenalty(first.id, p.id, options.pairingHistory ?? []),
    ),
  );
  const second = rng.weighted(partners, partnerWeights);

  return { first, second };
}

function partnerPool(
  first: Player,
  pool: Player[],
  options: SelectionOptions,
  respect: boolean,
): Player[] {
  return pool.filter((candidate) => {
    if (candidate.id === first.id) return false;
    if (respect) {
      if (first.exclusions.includes(candidate.id)) return false;
      if (candidate.exclusions.includes(first.id)) return false;
    }
    if (options.couplesOnly) {
      if (!first.preferences.canBePairedWithAnyone) return false;
      if (!candidate.preferences.canBePairedWithAnyone) return false;
    }
    return true;
  });
}

/** True when at least one legal pair exists in the current pool. */
export function hasViablePair(
  players: Player[],
  options: SelectionOptions,
): boolean {
  const pool = candidatePool(players, options);
  if (pool.length < 2) return false;
  const respect = options.respectExclusions !== false;
  return pool.some((p) => partnerPool(p, pool, options, respect).length > 0);
}

/** Bookkeeping applied after a selection so future weights stay balanced. */
export function recordSelection(
  players: Player[],
  selectedIds: string[],
  round: number,
): Player[] {
  return players.map((p) =>
    selectedIds.includes(p.id)
      ? {
          ...p,
          selectionCount: p.selectionCount + 1,
          lastSelectedRound: round,
        }
      : p,
  );
}

export function appendPairing(
  history: string[],
  ids: string[],
  limit = 24,
): string[] {
  if (ids.length < 2) return history;
  const next = [...history, pairKey(ids[0], ids[1])];
  return next.slice(-limit);
}
