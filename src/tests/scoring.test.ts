import { describe, expect, it } from "vitest";
import { applyScores, leaderboard, scoreRound } from "@/lib/game/scoring";

describe("scoring", () => {
  it("awards nothing when scoring is disabled", () => {
    expect(
      scoreRound({
        roundType: "solo",
        outcome: "completed",
        playerIds: ["a"],
        scoringEnabled: false,
      }),
    ).toEqual({});
  });

  it("awards one point for completing a solo challenge", () => {
    expect(
      scoreRound({
        roundType: "solo",
        outcome: "completed",
        playerIds: ["a"],
        scoringEnabled: true,
      }),
    ).toEqual({ a: 1 });
  });

  it("awards two points to a versus winner", () => {
    expect(
      scoreRound({
        roundType: "versus",
        outcome: "completed",
        playerIds: ["a", "b"],
        winnerIds: ["a"],
        scoringEnabled: true,
      }),
    ).toEqual({ a: 2 });
  });

  it("awards one point per player on a winning team", () => {
    expect(
      scoreRound({
        roundType: "team",
        outcome: "completed",
        playerIds: ["a", "b", "c", "d"],
        winnerIds: ["a", "b"],
        scoringEnabled: true,
      }),
    ).toEqual({ a: 1, b: 1 });
  });

  it("applies a modifier bonus", () => {
    expect(
      scoreRound({
        roundType: "solo",
        outcome: "completed",
        playerIds: ["a"],
        modifier: {
          id: "double-points",
          label: "Double points",
          description: "",
          scoreBonus: 1,
        },
        scoringEnabled: true,
      }),
    ).toEqual({ a: 2 });
  });

  it("never penalises a skip", () => {
    const awarded = scoreRound({
      roundType: "solo",
      outcome: "skipped",
      playerIds: ["a"],
      scoringEnabled: true,
    });
    expect(awarded).toEqual({});
    expect(applyScores({ a: 3 }, awarded)).toEqual({ a: 3 });
  });

  it("never penalises a reroll", () => {
    expect(
      scoreRound({
        roundType: "pair",
        outcome: "rerolled",
        playerIds: ["a", "b"],
        scoringEnabled: true,
      }),
    ).toEqual({});
  });

  it("accumulates scores across rounds", () => {
    let scores: Record<string, number> = {};
    scores = applyScores(scores, { a: 1, b: 2 });
    scores = applyScores(scores, { a: 3 });
    expect(scores).toEqual({ a: 4, b: 2 });
  });

  it("ranks players and shares a rank on a tie", () => {
    const rows = leaderboard({ a: 5, b: 5, c: 1 }, ["a", "b", "c"]);
    expect(rows[0].rank).toBe(1);
    expect(rows[1].rank).toBe(1);
    expect(rows[2].rank).toBe(3);
  });

  it("treats unscored players as zero", () => {
    const rows = leaderboard({}, ["a", "b"]);
    expect(rows.every((r) => r.points === 0)).toBe(true);
  });
});
