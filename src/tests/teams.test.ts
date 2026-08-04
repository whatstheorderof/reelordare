import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/game/seeded-random";
import { describeTeam, splitKey, splitTeams } from "@/lib/game/teams";
import { makeTestPlayers } from "./factories";

describe("team splitting", () => {
  it("splits everyone into two teams differing by at most one", () => {
    for (const count of [4, 5, 6, 7, 8]) {
      const players = makeTestPlayers(count);
      const split = splitTeams(players, createRng(`t${count}`));
      expect(split.a.length + split.b.length).toBe(count);
      expect(Math.abs(split.a.length - split.b.length)).toBeLessThanOrEqual(1);
    }
  });

  it("puts every active player on exactly one team", () => {
    const players = makeTestPlayers(6);
    const split = splitTeams(players, createRng("unique"));
    const all = [...split.a, ...split.b].sort();
    expect(new Set(all).size).toBe(6);
    expect(all).toEqual(players.map((p) => p.id).sort());
  });

  it("leaves out inactive and eliminated players", () => {
    const players = makeTestPlayers(6);
    players[0].isActive = false;
    const split = splitTeams(players, createRng("excluded"), {
      eliminatedIds: [players[1].id],
    });
    const all = [...split.a, ...split.b];
    expect(all).toHaveLength(4);
    expect(all).not.toContain(players[0].id);
    expect(all).not.toContain(players[1].id);
  });

  it("is deterministic for a given seed", () => {
    const players = makeTestPlayers(6);
    const a = splitTeams(players, createRng("same"));
    const b = splitTeams(players, createRng("same"));
    expect(a.key).toBe(b.key);
  });

  it("avoids reproducing a recent split", () => {
    const players = makeTestPlayers(6);
    const first = splitTeams(players, createRng("avoid"));
    const second = splitTeams(players, createRng("avoid"), {
      recentSplitKeys: [first.key],
    });
    expect(second.key).not.toBe(first.key);
  });

  it("produces varied splits across rounds", () => {
    const players = makeTestPlayers(6);
    const keys = new Set<string>();
    for (let i = 0; i < 12; i++) {
      keys.add(splitTeams(players, createRng(`round-${i}`)).key);
    }
    expect(keys.size).toBeGreaterThan(4);
  });

  it("treats mirrored teams as the same split", () => {
    expect(splitKey(["a", "b"], ["c", "d"])).toBe(
      splitKey(["d", "c"], ["b", "a"]),
    );
  });

  it("refuses to split fewer than two players", () => {
    const players = makeTestPlayers(3);
    players[1].isActive = false;
    players[2].isActive = false;
    expect(() => splitTeams(players, createRng("tiny"))).toThrow();
  });

  it("describes a roster readably", () => {
    const players = makeTestPlayers(3);
    expect(describeTeam(players.map((p) => p.id), players)).toBe(
      "Maya, Alex & Sam",
    );
    expect(describeTeam([players[0].id], players)).toBe("Maya");
    expect(describeTeam([], players)).toBe("");
  });
});
