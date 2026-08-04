import { describe, expect, it } from "vitest";
import { generateRound, resolveReelCount, shortLabel } from "@/lib/game/round-generator";
import { buildChallengePool } from "@/data/challenges";
import { makeTestPlayers, testSettings } from "./factories";

const pool = buildChallengePool(
  ["party-starter", "chaos", "game-night", "best-friends"],
  "standard",
);

const input = (overrides = {}) => ({
  sessionSeed: "TESTSEED",
  roundNumber: 1,
  mode: "group" as const,
  audience: "standard" as const,
  players: makeTestPlayers(6),
  eliminatedIds: [] as string[],
  settings: testSettings(),
  pool,
  recentChallengeIds: [] as string[],
  pairingHistory: [] as string[],
  recentSplitKeys: [] as string[],
  ...overrides,
});

describe("round generation", () => {
  it("is fully reproducible from a seed", () => {
    const a = generateRound(input());
    const b = generateRound(input());
    expect(a.challenge.id).toBe(b.challenge.id);
    expect(a.selectedPlayerIds).toEqual(b.selectedPlayerIds);
    expect(a.roundType).toBe(b.roundType);
    expect(a.reels.map((r) => r.targetIndex)).toEqual(
      b.reels.map((r) => r.targetIndex),
    );
  });

  it("stores the seed that produced the round", () => {
    expect(generateRound(input({ roundNumber: 7 })).seed).toBe("TESTSEED:7");
  });

  it("places the real result at targetIndex on every reel", () => {
    for (let round = 1; round <= 25; round++) {
      const result = generateRound(input({ roundNumber: round }));
      for (const reel of result.reels) {
        expect(reel.symbols[reel.targetIndex]).toBeDefined();
        expect(reel.targetIndex).toBeGreaterThanOrEqual(0);
        expect(reel.targetIndex).toBeLessThan(reel.symbols.length);
      }
    }
  });

  it("puts the selected player on the player reel", () => {
    for (let round = 1; round <= 20; round++) {
      const result = generateRound(input({ roundNumber: round }));
      if (result.selectedPlayerIds.length === 0) continue;
      const reel = result.reels.find((r) => r.kind === "player1");
      if (!reel) continue;
      expect(reel.symbols[reel.targetIndex].key).toBe(result.selectedPlayerIds[0]);
    }
  });

  it("puts the chosen challenge on the challenge reel", () => {
    for (let round = 1; round <= 20; round++) {
      const result = generateRound(input({ roundNumber: round }));
      const reel = result.reels.find((r) => r.kind === "challenge");
      expect(reel?.symbols[reel.targetIndex].key).toBe(result.challenge.id);
    }
  });

  it("honours a forced round type and forced players", () => {
    const players = makeTestPlayers(5);
    const result = generateRound(
      input({
        players,
        forcedRoundType: "solo",
        forcedPlayerIds: [players[3].id],
      }),
    );
    expect(result.roundType).toBe("solo");
    expect(result.selectedPlayerIds).toEqual([players[3].id]);
  });

  it("restricts the challenge to the requested categories", () => {
    for (let round = 1; round <= 12; round++) {
      const result = generateRound(
        input({
          roundNumber: round,
          forcedRoundType: "solo",
          forcedCategories: ["truth", "icebreaker"],
        }),
      );
      expect(["truth", "icebreaker"]).toContain(result.challenge.category);
    }
  });

  it("never selects an excluded player", () => {
    const players = makeTestPlayers(5);
    for (let round = 1; round <= 40; round++) {
      const result = generateRound(
        input({
          players,
          roundNumber: round,
          excludeIds: [players[0].id],
        }),
      );
      if (result.roundType === "everyone" || result.roundType === "vote") continue;
      if (result.teams) continue;
      expect(result.selectedPlayerIds).not.toContain(players[0].id);
    }
  });

  it("produces a varied mix of round types for a large group", () => {
    const seen = new Set<string>();
    for (let round = 1; round <= 40; round++) {
      seen.add(generateRound(input({ roundNumber: round })).roundType);
    }
    expect(seen.size).toBeGreaterThanOrEqual(4);
  });

  it("never creates a team round with fewer than four players", () => {
    const players = makeTestPlayers(3);
    for (let round = 1; round <= 40; round++) {
      const result = generateRound(input({ players, roundNumber: round }));
      expect(result.roundType).not.toBe("team");
    }
  });

  it("only produces solo or pair rounds in two-player games", () => {
    const players = makeTestPlayers(2);
    for (let round = 1; round <= 30; round++) {
      const result = generateRound(input({ players, roundNumber: round }));
      expect(result.selectedPlayerIds.length).toBeLessThanOrEqual(2);
      expect(result.roundType).not.toBe("team");
    }
  });

  it("never loads adult content into a standard session", () => {
    for (let round = 1; round <= 60; round++) {
      const result = generateRound(input({ roundNumber: round }));
      expect(result.challenge.audience).toBe("standard");
      expect(result.challenge.category).not.toBe("after-dark");
    }
  });

  it("balances teams when a team round comes up", () => {
    for (let round = 1; round <= 60; round++) {
      const result = generateRound(input({ roundNumber: round }));
      if (!result.teams) continue;
      expect(
        Math.abs(result.teams.a.length - result.teams.b.length),
      ).toBeLessThanOrEqual(1);
    }
  });
});

describe("reel configuration", () => {
  it("uses five reels for pair and versus rounds", () => {
    const settings = testSettings();
    expect(resolveReelCount("pair", settings)).toBe(5);
    expect(resolveReelCount("versus", settings)).toBe(5);
  });

  it("uses four reels for group rounds and three for solo", () => {
    const settings = testSettings();
    expect(resolveReelCount("team", settings)).toBe(4);
    expect(resolveReelCount("everyone", settings)).toBe(4);
    expect(resolveReelCount("solo", settings)).toBe(3);
  });

  it("honours an explicit reel-count preference", () => {
    const settings = testSettings({ reelCountPreference: 5 });
    expect(resolveReelCount("solo", settings)).toBe(5);
  });

  it("generates the matching number of reels", () => {
    const result = generateRound(input({ forcedRoundType: "pair" }));
    expect(result.reels).toHaveLength(5);
    const solo = generateRound(input({ forcedRoundType: "solo" }));
    expect(solo.reels).toHaveLength(3);
  });

  it("shortens long prompts for the reel window", () => {
    const label = shortLabel(
      "{p1} must perform a very long and elaborate challenge indeed. Then stop.",
    );
    expect(label.length).toBeLessThanOrEqual(26);
  });
});
