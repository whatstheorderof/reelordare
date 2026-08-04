"use client";

import { create } from "zustand";
import type { Challenge, ChallengeCategory, ChallengePack } from "@/types/challenge";
import type { Player, PlayerPreferences } from "@/types/player";
import { DEFAULT_PREFERENCES, PLAYER_COLOURS, initialsFor } from "@/types/player";
import type {
  GameFormat,
  GameMode,
  GameSettings,
  GameState,
  RoundOutcome,
  RoundResult,
  RoundType,
  SpinResult,
} from "@/types/game";
import { DEFAULT_SETTINGS, FORMAT_ROUNDS } from "@/types/game";
import { generateId, generateSeed } from "@/lib/game/seeded-random";
import { generateRound } from "@/lib/game/round-generator";
import {
  appendPairing,
  recordSelection,
  SelectionError,
} from "@/lib/game/selection-engine";
import { ChallengeFilterError } from "@/lib/game/challenge-filter";
import { applyScores, scoreRound } from "@/lib/game/scoring";
import { splitKey } from "@/lib/game/teams";
import { buildChallengePool } from "@/data/challenges";
import { STORAGE_KEYS, readJson, removeRaw, writeJson } from "@/lib/storage/local";
import { savedSessionSchema } from "@/lib/validation/schemas";

export const SESSION_VERSION = 1;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;

export type GameError = {
  code: string;
  message: string;
  hint: string;
} | null;

type StartOptions = {
  mode: GameMode;
  format: GameFormat;
  audience: "standard" | "adult";
  totalRounds?: number | null;
  settings?: Partial<GameSettings>;
};

type GameStore = GameState & {
  sessionSeed: string;
  recentSplitKeys: string[];
  customPacks: ChallengePack[];
  error: GameError;
  lastOutcome: RoundOutcome | null;
  hydrated: boolean;
  hasSavedSession: boolean;

  /* players */
  addPlayer: (name: string) => Player | null;
  updatePlayer: (id: string, patch: Partial<Player>) => void;
  updatePreferences: (id: string, patch: Partial<PlayerPreferences>) => void;
  removePlayer: (id: string) => void;
  reorderPlayers: (from: number, to: number) => void;
  togglePlayerActive: (id: string) => void;
  setPlayers: (players: Player[]) => void;
  toggleExclusion: (aId: string, bId: string) => void;

  /* lifecycle */
  setCustomPacks: (packs: ChallengePack[]) => void;
  applySettings: (patch: Partial<GameSettings>) => void;
  startGame: (options: StartOptions) => void;
  spin: (opts?: {
    forcedPlayerIds?: string[];
    forcedRoundType?: RoundType;
    excludeIds?: string[];
    forcedCategories?: ChallengeCategory[];
  }) => SpinResult | null;
  revealResult: () => void;
  resolveRound: (outcome: RoundOutcome, winnerIds?: string[]) => void;
  reroll: () => void;
  setActivePlayer: (id: string | null) => void;
  pause: () => void;
  resume: () => void;
  endGame: () => void;
  resetToSetup: () => void;
  clearError: () => void;

  /* persistence */
  hydrate: () => void;
  persist: () => void;
  restoreSession: () => boolean;
  discardSavedSession: () => void;

  /* derived */
  challengePool: () => Challenge[];
  activeRoster: () => Player[];
};

function makePlayer(name: string, index: number): Player {
  return {
    id: generateId("p"),
    name: name.trim(),
    avatarType: "initials",
    avatarValue: initialsFor(name),
    colour: PLAYER_COLOURS[index % PLAYER_COLOURS.length],
    isActive: true,
    selectionCount: 0,
    lastSelectedRound: null,
    skipTokensUsed: 0,
    exclusions: [],
    preferences: { ...DEFAULT_PREFERENCES },
  };
}

const initialState = (): GameState & {
  sessionSeed: string;
  recentSplitKeys: string[];
} => ({
  sessionId: generateId("s"),
  sessionSeed: generateSeed(),
  audience: "standard",
  mode: "reels",
  format: "quick",
  players: [],
  currentRound: 0,
  totalRounds: FORMAT_ROUNDS.quick,
  activePlayerId: null,
  selectedPlayerIds: [],
  selectedChallenge: null,
  currentResult: null,
  history: [],
  settings: DEFAULT_SETTINGS,
  status: "setup",
  pairingHistory: [],
  recentChallengeIds: [],
  recentSplitKeys: [],
  scores: {},
  eliminatedPlayerIds: [],
  startedAt: null,
  version: SESSION_VERSION,
});

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState(),
  customPacks: [],
  error: null,
  lastOutcome: null,
  hydrated: false,
  hasSavedSession: false,

  /* ------------------------------------------------------------------ */
  /* players                                                             */
  /* ------------------------------------------------------------------ */

  addPlayer: (name) => {
    const trimmed = name.trim();
    const players = get().players;
    if (!trimmed) {
      set({
        error: {
          code: "EMPTY_NAME",
          message: "That name is empty.",
          hint: "Type a name before adding a player.",
        },
      });
      return null;
    }
    if (players.length >= MAX_PLAYERS) {
      set({
        error: {
          code: "TOO_MANY_PLAYERS",
          message: `Reel or Dare supports up to ${MAX_PLAYERS} players.`,
          hint: "Remove a player before adding another.",
        },
      });
      return null;
    }
    if (
      players.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      set({
        error: {
          code: "DUPLICATE_NAME",
          message: `${trimmed} is already in the game.`,
          hint: "Give this player a different name or a nickname.",
        },
      });
      return null;
    }
    const player = makePlayer(trimmed, players.length);
    set({ players: [...players, player], error: null });
    return player;
  },

  updatePlayer: (id, patch) => {
    set({
      players: get().players.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
    get().persist();
  },

  updatePreferences: (id, patch) => {
    set({
      players: get().players.map((p) =>
        p.id === id ? { ...p, preferences: { ...p.preferences, ...patch } } : p,
      ),
    });
    get().persist();
  },

  removePlayer: (id) => {
    set({
      players: get()
        .players.filter((p) => p.id !== id)
        .map((p) => ({
          ...p,
          exclusions: p.exclusions.filter((e) => e !== id),
        })),
      selectedPlayerIds: get().selectedPlayerIds.filter((p) => p !== id),
      eliminatedPlayerIds: get().eliminatedPlayerIds.filter((p) => p !== id),
      activePlayerId: get().activePlayerId === id ? null : get().activePlayerId,
    });
    get().persist();
  },

  reorderPlayers: (from, to) => {
    const players = [...get().players];
    if (from < 0 || from >= players.length || to < 0 || to >= players.length)
      return;
    const [moved] = players.splice(from, 1);
    players.splice(to, 0, moved);
    set({ players });
    get().persist();
  },

  togglePlayerActive: (id) => {
    set({
      players: get().players.map((p) =>
        p.id === id ? { ...p, isActive: !p.isActive } : p,
      ),
    });
    get().persist();
  },

  setPlayers: (players) => set({ players }),

  toggleExclusion: (aId, bId) => {
    set({
      players: get().players.map((p) => {
        if (p.id === aId) {
          const has = p.exclusions.includes(bId);
          return {
            ...p,
            exclusions: has
              ? p.exclusions.filter((e) => e !== bId)
              : [...p.exclusions, bId],
          };
        }
        return p;
      }),
    });
    get().persist();
  },

  /* ------------------------------------------------------------------ */
  /* lifecycle                                                           */
  /* ------------------------------------------------------------------ */

  setCustomPacks: (packs) => set({ customPacks: packs }),

  applySettings: (patch) => {
    set({ settings: { ...get().settings, ...patch } });
    get().persist();
  },

  startGame: ({ mode, format, audience, totalRounds, settings }) => {
    const players = get().players;
    if (players.filter((p) => p.isActive).length < MIN_PLAYERS) {
      set({
        error: {
          code: "NOT_ENOUGH_PLAYERS",
          message: `You need at least ${MIN_PLAYERS} active players to start.`,
          hint: "Add another player or re-activate someone who is switched off.",
        },
      });
      return;
    }

    const nextSettings = { ...get().settings, ...settings };
    const rounds =
      totalRounds !== undefined ? totalRounds : FORMAT_ROUNDS[format];

    set({
      sessionId: generateId("s"),
      sessionSeed: generateSeed(),
      mode,
      format,
      audience,
      settings: nextSettings,
      totalRounds: rounds,
      currentRound: 0,
      history: [],
      pairingHistory: [],
      recentChallengeIds: [],
      recentSplitKeys: [],
      scores: {},
      eliminatedPlayerIds: [],
      selectedPlayerIds: [],
      selectedChallenge: null,
      currentResult: null,
      activePlayerId: players.find((p) => p.isActive)?.id ?? null,
      status: "ready",
      startedAt: Date.now(),
      error: null,
      lastOutcome: null,
      players: players.map((p) => ({
        ...p,
        selectionCount: 0,
        lastSelectedRound: null,
        skipTokensUsed: 0,
      })),
    });
    get().persist();
  },

  spin: (opts = {}) => {
    const state = get();
    if (state.status === "spinning") return null;

    const roundNumber = state.currentRound + 1;

    try {
      const result = generateRound({
        sessionSeed: state.sessionSeed,
        roundNumber,
        mode: state.mode,
        audience: state.audience,
        players: state.players,
        eliminatedIds: state.eliminatedPlayerIds,
        settings: state.settings,
        pool: state.challengePool(),
        recentChallengeIds: state.recentChallengeIds,
        pairingHistory: state.pairingHistory,
        recentSplitKeys: state.recentSplitKeys,
        forcedPlayerIds: opts.forcedPlayerIds,
        forcedRoundType: opts.forcedRoundType,
        excludeIds: opts.excludeIds,
        forcedCategories: opts.forcedCategories,
      });

      set({
        status: "spinning",
        currentRound: roundNumber,
        currentResult: result,
        selectedPlayerIds: result.selectedPlayerIds,
        selectedChallenge: result.challenge,
        error: null,
        lastOutcome: null,
      });
      return result;
    } catch (err) {
      if (err instanceof SelectionError) {
        set({ error: { code: err.code, message: err.message, hint: err.hint } });
      } else if (err instanceof ChallengeFilterError) {
        set({
          error: {
            code: "NO_CHALLENGES",
            message: err.message,
            hint: err.hint,
          },
        });
      } else {
        set({
          error: {
            code: "SPIN_FAILED",
            message: "Something went wrong generating that round.",
            hint: "Try spinning again, or adjust the game settings.",
          },
        });
      }
      return null;
    }
  },

  revealResult: () => {
    if (get().status !== "spinning") return;
    set({ status: "result" });
    get().persist();
  },

  resolveRound: (outcome, winnerIds) => {
    const state = get();
    const result = state.currentResult;
    if (!result) return;

    const awarded = scoreRound({
      roundType: result.roundType,
      outcome,
      playerIds: result.selectedPlayerIds,
      winnerIds,
      modifier: result.modifier,
      scoringEnabled: state.settings.scoringEnabled,
    });

    const record: RoundResult = {
      roundNumber: result.roundNumber,
      roundType: result.roundType,
      playerIds: result.selectedPlayerIds,
      challengeId: result.challenge.id,
      challengeText: result.challenge.text,
      outcome,
      pointsAwarded: awarded,
      timestamp: Date.now(),
    };

    const players = recordSelection(
      state.players,
      result.selectedPlayerIds,
      result.roundNumber,
    ).map((p) =>
      outcome === "skipped" && result.selectedPlayerIds.includes(p.id)
        ? { ...p, skipTokensUsed: p.skipTokensUsed + 1 }
        : p,
    );

    const pairingHistory = appendPairing(
      state.pairingHistory,
      result.selectedPlayerIds,
    );

    const recentSplitKeys = result.teams
      ? [...state.recentSplitKeys, splitKey(result.teams.a, result.teams.b)].slice(-4)
      : state.recentSplitKeys;

    const recentChallengeIds = [
      ...state.recentChallengeIds,
      result.challenge.id,
    ].slice(-40);

    // Elimination: the selected player leaves the pool on configured rounds.
    let eliminatedPlayerIds = state.eliminatedPlayerIds;
    if (
      state.format === "elimination" &&
      outcome !== "rerolled" &&
      result.roundNumber % state.settings.eliminationEveryNRounds === 0 &&
      result.selectedPlayerIds.length > 0
    ) {
      const remaining = players.filter(
        (p) => p.isActive && !eliminatedPlayerIds.includes(p.id),
      );
      if (remaining.length > 2) {
        eliminatedPlayerIds = [
          ...eliminatedPlayerIds,
          result.selectedPlayerIds[0],
        ];
      }
    }

    const remainingActive = players.filter(
      (p) => p.isActive && !eliminatedPlayerIds.includes(p.id),
    );

    const reachedRoundLimit =
      state.totalRounds !== null && result.roundNumber >= state.totalRounds;
    const eliminationWinner =
      state.format === "elimination" && remainingActive.length <= 1;

    // Pass-the-bottle hands the spin to the person who was selected.
    const nextActive =
      state.settings.bottleSubMode === "pass" && result.selectedPlayerIds[0]
        ? result.selectedPlayerIds[0]
        : nextInRotation(players, state.activePlayerId, eliminatedPlayerIds);

    set({
      players,
      history: [...state.history, record],
      scores: applyScores(state.scores, awarded),
      pairingHistory,
      recentChallengeIds,
      recentSplitKeys,
      eliminatedPlayerIds,
      selectedPlayerIds: [],
      selectedChallenge: null,
      currentResult: null,
      activePlayerId: nextActive,
      lastOutcome: outcome,
      status: reachedRoundLimit || eliminationWinner ? "complete" : "ready",
    });

    get().persist();
  },

  reroll: () => {
    const state = get();
    if (!state.currentResult) return;
    // Step the round back so the reroll reuses the same round number with a
    // fresh salt, then spin again.
    set({
      currentRound: state.currentRound - 1,
      currentResult: null,
      selectedChallenge: null,
      selectedPlayerIds: [],
      status: "ready",
      sessionSeed: `${state.sessionSeed}~r${state.currentRound}`,
    });
  },

  setActivePlayer: (id) => set({ activePlayerId: id }),

  pause: () => {
    if (get().status === "complete") return;
    set({ status: "paused" });
  },

  resume: () => {
    if (get().status !== "paused") return;
    set({ status: get().currentResult ? "result" : "ready" });
  },

  endGame: () => {
    set({ status: "complete" });
    get().persist();
  },

  resetToSetup: () => {
    const { players, settings, customPacks } = get();
    removeRaw(STORAGE_KEYS.session);
    set({
      ...initialState(),
      players,
      settings,
      customPacks,
      hydrated: true,
      hasSavedSession: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),

  /* ------------------------------------------------------------------ */
  /* persistence                                                         */
  /* ------------------------------------------------------------------ */

  hydrate: () => {
    if (get().hydrated) return;
    const raw = readJson<unknown>(STORAGE_KEYS.session);
    let hasSavedSession = false;
    if (raw) {
      const parsed = savedSessionSchema.safeParse(raw);
      if (parsed.success && parsed.data.status !== "complete") {
        hasSavedSession = true;
      } else {
        removeRaw(STORAGE_KEYS.session);
      }
    }
    set({ hydrated: true, hasSavedSession });
  },

  persist: () => {
    const s = get();
    if (s.status === "setup" && s.history.length === 0) return;
    writeJson(STORAGE_KEYS.session, {
      sessionId: s.sessionId,
      sessionSeed: s.sessionSeed,
      audience: s.audience,
      mode: s.mode,
      format: s.format,
      players: s.players,
      currentRound: s.currentRound,
      totalRounds: s.totalRounds,
      activePlayerId: s.activePlayerId,
      selectedPlayerIds: s.selectedPlayerIds,
      history: s.history,
      settings: s.settings,
      status: s.status === "spinning" ? "ready" : s.status,
      pairingHistory: s.pairingHistory,
      recentChallengeIds: s.recentChallengeIds,
      recentSplitKeys: s.recentSplitKeys,
      scores: s.scores,
      eliminatedPlayerIds: s.eliminatedPlayerIds,
      startedAt: s.startedAt,
      version: SESSION_VERSION,
    });
  },

  restoreSession: () => {
    const raw = readJson<Record<string, unknown>>(STORAGE_KEYS.session);
    if (!raw) return false;
    const parsed = savedSessionSchema.safeParse(raw);
    if (!parsed.success) {
      removeRaw(STORAGE_KEYS.session);
      set({ hasSavedSession: false });
      return false;
    }
    const data = parsed.data;
    set({
      ...(data as unknown as GameState),
      sessionSeed:
        typeof raw.sessionSeed === "string" ? raw.sessionSeed : generateSeed(),
      recentSplitKeys: Array.isArray(raw.recentSplitKeys)
        ? (raw.recentSplitKeys as string[])
        : [],
      currentResult: null,
      selectedChallenge: null,
      status: data.status === "result" ? "ready" : data.status,
      hydrated: true,
      hasSavedSession: false,
      error: null,
    });
    return true;
  },

  discardSavedSession: () => {
    removeRaw(STORAGE_KEYS.session);
    set({ hasSavedSession: false });
  },

  /* ------------------------------------------------------------------ */
  /* derived                                                             */
  /* ------------------------------------------------------------------ */

  challengePool: () => {
    const s = get();
    return buildChallengePool(s.settings.packIds, s.audience, s.customPacks);
  },

  activeRoster: () => {
    const s = get();
    return s.players.filter(
      (p) => p.isActive && !s.eliminatedPlayerIds.includes(p.id),
    );
  },
}));

function nextInRotation(
  players: Player[],
  currentId: string | null,
  eliminated: string[],
): string | null {
  const pool = players.filter((p) => p.isActive && !eliminated.includes(p.id));
  if (pool.length === 0) return null;
  if (!currentId) return pool[0].id;
  const index = pool.findIndex((p) => p.id === currentId);
  if (index === -1) return pool[0].id;
  return pool[(index + 1) % pool.length].id;
}
