import { describe, expect, it } from "vitest";
import type { Challenge } from "@/types/challenge";
import { CHALLENGE_DEFAULTS } from "@/types/challenge";
import {
  ChallengeFilterError,
  filterChallenges,
  isAudienceAllowed,
  renderChallengeText,
  requireChallenges,
} from "@/lib/game/challenge-filter";
import { buildChallengePool, packsForAudience, BUILT_IN_PACKS } from "@/data/challenges";
import { makeTestPlayers, testSettings } from "./factories";

const base = (overrides: Partial<Challenge>): Challenge => ({
  ...CHALLENGE_DEFAULTS,
  id: "test-1",
  text: "Do the thing.",
  category: "dare",
  ...overrides,
});

describe("adult content separation", () => {
  it("blocks adult challenges from standard sessions", () => {
    const adult = base({ audience: "adult", category: "after-dark" });
    expect(isAudienceAllowed(adult, "standard")).toBe(false);
    expect(isAudienceAllowed(adult, "adult")).toBe(true);
  });

  it("never exposes adult packs for a standard audience", () => {
    const packs = packsForAudience("standard");
    expect(packs.every((p) => p.audience === "standard")).toBe(true);
    expect(packs.length).toBeGreaterThan(0);
  });

  it("strips adult challenges even if an adult pack id is requested", () => {
    const pool = buildChallengePool(
      ["ad-spicy", "ad-very-spicy"],
      "standard",
    );
    expect(pool.every((c) => c.audience === "standard")).toBe(true);
  });

  it("includes adult packs only for an adult audience", () => {
    const pool = buildChallengePool(["ad-flirty"], "adult");
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((c) => c.audience === "adult")).toBe(true);
  });

  it("keeps every shipped standard pack free of adult content", () => {
    for (const pack of BUILT_IN_PACKS.filter((p) => p.audience === "standard")) {
      for (const challenge of pack.challenges) {
        expect(challenge.audience).toBe("standard");
        expect(challenge.category).not.toBe("after-dark");
      }
    }
  });
});

describe("challenge filtering", () => {
  const participants = makeTestPlayers(4);

  const ctx = (overrides = {}) => ({
    audience: "standard" as const,
    playerCount: 4,
    participants,
    roundType: "solo" as const,
    settings: testSettings(),
    recentChallengeIds: [],
    ...overrides,
  });

  it("filters by participant type for the round", () => {
    const pool = [
      base({ id: "a", participantType: "solo" }),
      base({ id: "b", participantType: "pair" }),
      base({ id: "c", participantType: "everyone" }),
    ];
    expect(filterChallenges(pool, ctx()).map((c) => c.id)).toEqual(["a"]);
    expect(
      filterChallenges(pool, ctx({ roundType: "pair" })).map((c) => c.id),
    ).toEqual(["b"]);
  });

  it("filters by player count limits", () => {
    const pool = [
      base({ id: "big", minimumPlayers: 6 }),
      base({ id: "small", maximumPlayers: 3 }),
      base({ id: "fits" }),
    ];
    expect(filterChallenges(pool, ctx()).map((c) => c.id)).toEqual(["fits"]);
  });

  it("filters by the intensity ceiling", () => {
    const pool = [
      base({ id: "mild", intensity: 1 }),
      base({ id: "wild", intensity: 4 }),
    ];
    const result = filterChallenges(
      pool,
      ctx({ settings: testSettings({ maxIntensity: 2 }) }),
    );
    expect(result.map((c) => c.id)).toEqual(["mild"]);
  });

  it("filters by disabled categories", () => {
    const pool = [
      base({ id: "d", category: "dare" }),
      base({ id: "t", category: "truth" }),
    ];
    const result = filterChallenges(
      pool,
      ctx({ settings: testSettings({ enabledCategories: ["truth"] }) }),
    );
    expect(result.map((c) => c.id)).toEqual(["t"]);
  });

  it("respects host safety toggles", () => {
    const pool = [
      base({ id: "contact", requiresPhysicalContact: true }),
      base({ id: "drink", includesDrinking: true }),
      base({ id: "clean" }),
    ];
    const result = filterChallenges(pool, ctx());
    expect(result.map((c) => c.id)).toEqual(["clean"]);
  });

  it("lets a single player's preference veto a challenge for everyone", () => {
    const shy = makeTestPlayers(2);
    shy[1].preferences.physicalContactAllowed = false;

    const pool = [base({ id: "contact", requiresPhysicalContact: true })];
    const settings = testSettings();
    settings.safety.allowPhysicalContact = true;

    const allowed = filterChallenges(
      pool,
      ctx({ participants: [shy[0]], settings }),
    );
    const blocked = filterChallenges(pool, ctx({ participants: shy, settings }));

    expect(allowed).toHaveLength(1);
    expect(blocked).toHaveLength(0);
  });

  it("avoids recently used challenges when repeats are off", () => {
    const pool = [base({ id: "a" }), base({ id: "b" })];
    const result = filterChallenges(pool, ctx({ recentChallengeIds: ["a"] }));
    expect(result.map((c) => c.id)).toEqual(["b"]);
  });

  it("falls back to the full set rather than dead-ending", () => {
    const pool = [base({ id: "a" }), base({ id: "b" })];
    const result = filterChallenges(
      pool,
      ctx({ recentChallengeIds: ["a", "b"] }),
    );
    expect(result).toHaveLength(2);
  });

  it("allows repeats when the setting is on", () => {
    const pool = [base({ id: "a" }), base({ id: "b" })];
    const result = filterChallenges(
      pool,
      ctx({
        recentChallengeIds: ["a"],
        settings: testSettings({ allowRepeats: true }),
      }),
    );
    expect(result).toHaveLength(2);
  });

  it("throws a fixable error when nothing matches", () => {
    try {
      requireChallenges([], ctx());
      throw new Error("expected a ChallengeFilterError");
    } catch (err) {
      expect(err).toBeInstanceOf(ChallengeFilterError);
      expect((err as ChallengeFilterError).hint).toMatch(/categor|intensity|pack/i);
    }
  });
});

describe("text rendering", () => {
  it("replaces player and team tokens", () => {
    expect(
      renderChallengeText("{p1} must stare at {p2}.", ["Maya", "Alex"]),
    ).toBe("Maya must stare at Alex.");
    expect(renderChallengeText("Go, {team}!", [], "Team Gold")).toBe(
      "Go, Team Gold!",
    );
  });

  it("uses readable placeholders when a name is missing", () => {
    expect(renderChallengeText("{p1} and {p2}", [])).toBe("Player 1 and Player 2");
  });
});
