import { describe, expect, it } from "vitest";
import {
  normalise,
  pairKey,
  pairingPenalty,
  playerWeight,
  activePlayers,
} from "@/lib/game/fairness";
import { makeTestPlayer, makeTestPlayers } from "./factories";

describe("fairness weighting", () => {
  it("heavily penalises a player picked in the previous round", () => {
    const fresh = makeTestPlayer("Maya");
    const justPicked = makeTestPlayer("Alex", 1, {
      lastSelectedRound: 4,
      selectionCount: 1,
    });
    const equallyPicked = makeTestPlayer("Sam", 2, {
      lastSelectedRound: 1,
      selectionCount: 1,
    });

    const ctx = { currentRound: 5 };
    expect(playerWeight(justPicked, ctx)).toBeLessThan(
      playerWeight(equallyPicked, ctx),
    );
    expect(playerWeight(justPicked, ctx)).toBeLessThan(playerWeight(fresh, ctx));
  });

  it("gives players with fewer turns a higher weight", () => {
    const rarely = makeTestPlayer("Maya", 0, { selectionCount: 1 });
    const often = makeTestPlayer("Alex", 1, { selectionCount: 6 });
    const ctx = { currentRound: 10 };
    expect(playerWeight(rarely, ctx)).toBeGreaterThan(playerWeight(often, ctx));
  });

  it("treats everyone equally when fairness assist is off", () => {
    const a = makeTestPlayer("Maya", 0, {
      selectionCount: 9,
      lastSelectedRound: 4,
    });
    const b = makeTestPlayer("Alex", 1, { selectionCount: 0 });
    const ctx = { currentRound: 5, fairnessAssist: false };
    expect(playerWeight(a, ctx)).toBe(playerWeight(b, ctx));
  });

  it("orders pairing keys consistently", () => {
    expect(pairKey("b", "a")).toBe(pairKey("a", "b"));
  });

  it("penalises the most recent pairing hardest", () => {
    const history = ["a|b", "c|d", "a|c"];
    const recent = pairingPenalty("a", "c", history);
    const older = pairingPenalty("a", "b", history);
    const never = pairingPenalty("a", "d", history);

    expect(recent).toBeLessThan(older);
    expect(older).toBeLessThan(never);
    expect(never).toBe(1);
  });

  it("penalises repeat pairings more each time", () => {
    const once = pairingPenalty("a", "b", ["a|b", "x|y", "x|y"]);
    const thrice = pairingPenalty("a", "b", ["a|b", "a|b", "a|b"]);
    expect(thrice).toBeLessThan(once);
  });

  it("normalises weights to sum to one", () => {
    const out = normalise([2, 3, 5]);
    expect(out.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(out[2]).toBeCloseTo(0.5);
  });

  it("normalises an all-zero set into a uniform spread", () => {
    const out = normalise([0, 0, 0, 0]);
    expect(out).toEqual([0.25, 0.25, 0.25, 0.25]);
  });

  it("excludes inactive and eliminated players", () => {
    const players = makeTestPlayers(4);
    players[1].isActive = false;
    const pool = activePlayers(players, [players[2].id]);
    expect(pool.map((p) => p.name)).toEqual(["Maya", "Jamie"]);
  });
});
