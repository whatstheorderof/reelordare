import type { Challenge, ChallengeCategory } from "@/types/challenge";
import type { Player } from "@/types/player";
import type {
  GameMode,
  GameSettings,
  Modifier,
  ReelCount,
  ReelKind,
  ReelSymbol,
  RoundType,
  SpinResult,
  WildcardEffect,
} from "@/types/game";
import { INTENSITY_LABELS, CATEGORY_LABELS } from "@/types/challenge";
import { createRng, roundSeed, type Rng } from "./seeded-random";
import { selectPair, selectPlayer, hasViablePair } from "./selection-engine";
import { requireChallenges } from "./challenge-filter";
import { splitTeams } from "./teams";
import { MODIFIERS, WILDCARDS } from "@/data/modifiers";
import { activePlayers } from "./fairness";

export type GenerateInput = {
  sessionSeed: string;
  roundNumber: number;
  mode: GameMode;
  audience: "standard" | "adult";
  players: Player[];
  eliminatedIds: string[];
  settings: GameSettings;
  pool: Challenge[];
  recentChallengeIds: string[];
  pairingHistory: string[];
  recentSplitKeys: string[];
  /** Pre-decided by the bottle in hybrid mode. */
  forcedPlayerIds?: string[];
  /** Overrides the weighted round-type roll. */
  forcedRoundType?: RoundType;
  /** Excluded from selection (usually the current spinner). */
  excludeIds?: string[];
  /** Restricts the challenge to these categories (e.g. a Truth-or-Dare pick). */
  forcedCategories?: ChallengeCategory[];
};

/* -------------------------------------------------------------------------
   Round-type planning
------------------------------------------------------------------------- */

/**
 * Target mix for group play, tuned so large groups don't sit through a string
 * of solo challenges. Weights are relative, not percentages.
 */
function roundTypeWeights(
  mode: GameMode,
  playerCount: number,
  roundNumber: number,
): { type: RoundType; weight: number }[] {
  if (mode === "reels") {
    return [
      { type: "solo", weight: 5 },
      { type: "pair", weight: playerCount >= 3 ? 3 : 1 },
      { type: "versus", weight: playerCount >= 3 ? 2 : 1 },
    ];
  }

  if (mode === "bottle") {
    return [
      { type: "solo", weight: 6 },
      { type: "pair", weight: playerCount >= 3 ? 3 : 2 },
    ];
  }

  if (mode === "hybrid") {
    return [
      { type: "solo", weight: 5 },
      { type: "pair", weight: playerCount >= 3 ? 4 : 2 },
      { type: "versus", weight: playerCount >= 4 ? 2 : 0 },
      { type: "everyone", weight: playerCount >= 4 ? 1 : 0 },
    ];
  }

  // Group Party: roughly 6 solo / 5 pair-versus / 4 team / 3 everyone / 2 wildcard
  // across a 20-round game, with a wildcard nudge later in the session.
  const big = playerCount >= 4;
  return [
    { type: "solo", weight: 6 },
    { type: "pair", weight: big ? 3 : 2 },
    { type: "versus", weight: big ? 2 : 1 },
    { type: "team", weight: playerCount >= 4 ? 4 : 0 },
    { type: "everyone", weight: playerCount >= 3 ? 3 : 1 },
    { type: "vote", weight: playerCount >= 3 ? 2 : 0 },
    { type: "wildcard", weight: roundNumber > 3 ? 2 : 0 },
  ];
}

export function chooseRoundType(
  rng: Rng,
  mode: GameMode,
  players: Player[],
  eliminatedIds: string[],
  roundNumber: number,
  settings: GameSettings,
): RoundType {
  const pool = activePlayers(players, eliminatedIds);
  const count = pool.length;

  let options = roundTypeWeights(mode, count, roundNumber).filter(
    (o) => o.weight > 0,
  );

  if (!settings.safety.allowPairChallenges) {
    options = options.filter((o) => o.type !== "pair" && o.type !== "versus");
  }

  const pairPossible = hasViablePair(players, {
    currentRound: roundNumber,
    eliminatedIds,
    couplesOnly: settings.safety.couplesOnlyPairings,
    fairnessAssist: settings.fairnessAssist,
  });
  if (!pairPossible) {
    options = options.filter((o) => o.type !== "pair" && o.type !== "versus");
  }
  if (count < 4) options = options.filter((o) => o.type !== "team");

  if (options.length === 0) return "solo";

  return rng.weighted(
    options.map((o) => o.type),
    options.map((o) => o.weight),
  );
}

/* -------------------------------------------------------------------------
   Intensity ramp
------------------------------------------------------------------------- */

/** Full Party gradually raises the ceiling; other formats stay flat. */
export function intensityCeiling(
  settings: GameSettings,
  roundNumber: number,
  totalRounds: number | null,
): 1 | 2 | 3 | 4 {
  if (!totalRounds || totalRounds < 12) return settings.maxIntensity;
  const progress = roundNumber / totalRounds;
  const ramped = progress < 0.3 ? 1 : progress < 0.6 ? 2 : progress < 0.85 ? 3 : 4;
  return Math.min(settings.maxIntensity, ramped) as 1 | 2 | 3 | 4;
}

/* -------------------------------------------------------------------------
   Reel strips
------------------------------------------------------------------------- */

const STRIP_LENGTH = 14;

/**
 * Builds a reel strip whose element at `targetIndex` is the real result. The
 * other slots are decoys so the spin looks legitimate.
 */
function buildStrip(
  rng: Rng,
  target: ReelSymbol,
  decoys: ReelSymbol[],
): { symbols: ReelSymbol[]; targetIndex: number } {
  const filler: ReelSymbol[] = [];
  const source = decoys.filter((d) => d.key !== target.key);

  for (let i = 0; i < STRIP_LENGTH - 1; i++) {
    filler.push(
      source.length > 0
        ? source[(i + rng.int(0, Math.max(0, source.length - 1))) % source.length]
        : target,
    );
  }

  const targetIndex = rng.int(0, STRIP_LENGTH - 1);
  const symbols = [...filler];
  symbols.splice(targetIndex, 0, target);
  return { symbols: symbols.slice(0, STRIP_LENGTH), targetIndex };
}

function playerSymbol(p: Player): ReelSymbol {
  return {
    key: p.id,
    label: p.name,
    colour: p.colour,
    emoji: p.avatarType === "emoji" ? p.avatarValue : undefined,
  };
}

function challengeSymbol(c: Challenge): ReelSymbol {
  return { key: c.id, label: shortLabel(c.text), sublabel: CATEGORY_LABELS[c.category] };
}

/** Trims a prompt down to something that fits a reel window. */
export function shortLabel(text: string, max = 26): string {
  const clean = text.replace(/\{p1\}/g, "").replace(/\{p2\}/g, "").trim();
  const firstClause = clean.split(/[.!?]/)[0].trim() || clean;
  if (firstClause.length <= max) return firstClause;
  return `${firstClause.slice(0, max - 1).trimEnd()}…`;
}

/* -------------------------------------------------------------------------
   Generator
------------------------------------------------------------------------- */

export function resolveReelCount(
  roundType: RoundType,
  settings: GameSettings,
): ReelCount {
  if (settings.reelCountPreference !== "auto") {
    return settings.reelCountPreference;
  }
  if (roundType === "pair" || roundType === "versus") return 5;
  if (roundType === "team" || roundType === "everyone" || roundType === "vote")
    return 4;
  return 3;
}

export function generateRound(input: GenerateInput): SpinResult {
  const seed = roundSeed(input.sessionSeed, input.roundNumber);
  const rng = createRng(seed);

  const roundType =
    input.forcedRoundType ??
    chooseRoundType(
      rng,
      input.mode,
      input.players,
      input.eliminatedIds,
      input.roundNumber,
      input.settings,
    );

  const selectionOptions = {
    currentRound: input.roundNumber,
    pairingHistory: input.pairingHistory,
    fairnessAssist: input.settings.fairnessAssist,
    eliminatedIds: input.eliminatedIds,
    excludeIds: input.excludeIds,
    couplesOnly: input.settings.safety.couplesOnlyPairings,
    respectExclusions: true,
  };

  const pool = activePlayers(input.players, input.eliminatedIds);

  // --- who is playing -----------------------------------------------------
  let selected: Player[] = [];
  let teams: { a: string[]; b: string[] } | undefined;

  const forced = input.forcedPlayerIds
    ?.map((id) => input.players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  if (roundType === "team") {
    const split = splitTeams(input.players, rng, {
      eliminatedIds: input.eliminatedIds,
      recentSplitKeys: input.recentSplitKeys,
    });
    teams = { a: split.a, b: split.b };
    selected = pool;
  } else if (roundType === "everyone" || roundType === "vote") {
    selected = pool;
  } else if (roundType === "pair" || roundType === "versus") {
    if (forced && forced.length >= 2) {
      selected = forced.slice(0, 2);
    } else if (forced && forced.length === 1) {
      const partner = selectPlayer(input.players, rng, {
        ...selectionOptions,
        excludeIds: [...(input.excludeIds ?? []), forced[0].id],
      });
      selected = [forced[0], partner];
    } else {
      const pair = selectPair(input.players, rng, selectionOptions);
      selected = [pair.first, pair.second];
    }
  } else if (roundType === "wildcard") {
    selected = forced?.length
      ? [forced[0]]
      : [selectPlayer(input.players, rng, selectionOptions)];
  } else {
    selected = forced?.length
      ? [forced[0]]
      : [selectPlayer(input.players, rng, selectionOptions)];
  }

  // --- which challenge ----------------------------------------------------
  const participants =
    roundType === "team" || roundType === "everyone" || roundType === "vote"
      ? pool
      : selected;

  const settingsForFilter = input.forcedCategories?.length
    ? {
        ...input.settings,
        enabledCategories: input.settings.enabledCategories.filter((c) =>
          input.forcedCategories!.includes(c),
        ),
      }
    : input.settings;

  const candidates = requireChallenges(input.pool, {
    audience: input.audience,
    playerCount: pool.length,
    participants,
    roundType,
    settings: settingsForFilter.enabledCategories.length
      ? settingsForFilter
      : input.settings,
    recentChallengeIds: input.recentChallengeIds,
  });

  const challenge = rng.pick(candidates);

  // --- modifier & wildcard -----------------------------------------------
  const reelCount = resolveReelCount(roundType, input.settings);
  const wantsModifier = reelCount >= 4;
  const modifier: Modifier | null = wantsModifier ? rng.pick(MODIFIERS) : null;

  const wildcard: WildcardEffect | null =
    roundType === "wildcard" ? rng.pick(WILDCARDS).effect : null;

  // --- reel strips --------------------------------------------------------
  const reels: SpinResult["reels"] = [];
  const playerDecoys = pool.map(playerSymbol);
  const challengeDecoys = candidates.slice(0, 24).map(challengeSymbol);

  const push = (kind: ReelKind, target: ReelSymbol, decoys: ReelSymbol[]) => {
    const { symbols, targetIndex } = buildStrip(rng, target, decoys);
    reels.push({ kind, symbols, targetIndex });
  };

  const p1 = selected[0];
  const p2 = selected[1];

  if (reelCount === 3) {
    push("player1", p1 ? playerSymbol(p1) : groupSymbol(roundType), playerDecoys);
    push("challenge", challengeSymbol(challenge), challengeDecoys);
    push("difficulty", intensitySymbol(challenge.intensity), intensityDecoys());
  } else if (reelCount === 4) {
    push("player1", p1 ? playerSymbol(p1) : groupSymbol(roundType), playerDecoys);
    push(
      "player2",
      p2 ? playerSymbol(p2) : groupSymbol(roundType),
      playerDecoys,
    );
    push("challenge", challengeSymbol(challenge), challengeDecoys);
    push(
      "modifier",
      { key: modifier?.id ?? "none", label: modifier?.label ?? "Straight up" },
      MODIFIERS.map((m) => ({ key: m.id, label: m.label })),
    );
  } else {
    push("player1", p1 ? playerSymbol(p1) : groupSymbol(roundType), playerDecoys);
    push(
      "player2",
      p2 ? playerSymbol(p2) : groupSymbol(roundType),
      playerDecoys,
    );
    push(
      "category",
      { key: challenge.category, label: CATEGORY_LABELS[challenge.category] },
      Object.entries(CATEGORY_LABELS).map(([key, label]) => ({ key, label })),
    );
    push("challenge", challengeSymbol(challenge), challengeDecoys);
    push(
      "modifier",
      { key: modifier?.id ?? "none", label: modifier?.label ?? "Straight up" },
      MODIFIERS.map((m) => ({ key: m.id, label: m.label })),
    );
  }

  return {
    roundNumber: input.roundNumber,
    seed,
    roundType,
    selectedPlayerIds: selected.map((p) => p.id),
    teams,
    challenge,
    modifier,
    wildcard,
    reels,
  };
}

function groupSymbol(roundType: RoundType): ReelSymbol {
  return {
    key: `group-${roundType}`,
    label: roundType === "team" ? "Teams" : "Everyone",
    emoji: roundType === "team" ? "🤝" : "🎉",
  };
}

function intensitySymbol(intensity: 1 | 2 | 3 | 4): ReelSymbol {
  return { key: `i${intensity}`, label: INTENSITY_LABELS[intensity] };
}

function intensityDecoys(): ReelSymbol[] {
  return ([1, 2, 3, 4] as const).map(intensitySymbol);
}
