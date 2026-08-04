import { describe, expect, it } from "vitest";
import { createRng } from "@/lib/game/seeded-random";
import {
  SelectionError,
  appendPairing,
  hasViablePair,
  recordSelection,
  selectPair,
  selectPlayer,
} from "@/lib/game/selection-engine";
import { makeTestPlayers } from "./factories";

describe("selection engine", () => {
  it("never selects an inactive player", () => {
    const players = makeTestPlayers(4);
    players[0].isActive = false;
    players[2].isActive = false;

    for (let i = 0; i < 60; i++) {
      const picked = selectPlayer(players, createRng(`s${i}`), {
        currentRound: i,
      });
      expect(picked.isActive).toBe(true);
    }
  });

  it("never selects an eliminated player", () => {
    const players = makeTestPlayers(4);
    const out = players[1].id;
    for (let i = 0; i < 60; i++) {
      const picked = selectPlayer(players, createRng(`e${i}`), {
        currentRound: i,
        eliminatedIds: [out],
      });
      expect(picked.id).not.toBe(out);
    }
  });

  it("honours excludeIds so the bottle cannot point at the spinner", () => {
    const players = makeTestPlayers(5);
    const spinner = players[2].id;
    for (let i = 0; i < 80; i++) {
      const picked = selectPlayer(players, createRng(`x${i}`), {
        currentRound: i,
        excludeIds: [spinner],
      });
      expect(picked.id).not.toBe(spinner);
    }
  });

  it("throws a helpful error when nobody can be selected", () => {
    const players = makeTestPlayers(2);
    players.forEach((p) => (p.isActive = false));
    try {
      selectPlayer(players, createRng("none"), { currentRound: 1 });
      throw new Error("expected a SelectionError");
    } catch (err) {
      expect(err).toBeInstanceOf(SelectionError);
      expect((err as SelectionError).hint).toMatch(/re-activate|exclusion/i);
    }
  });

  it("never pairs a player with themselves", () => {
    const players = makeTestPlayers(4);
    for (let i = 0; i < 100; i++) {
      const { first, second } = selectPair(players, createRng(`p${i}`), {
        currentRound: i,
      });
      expect(first.id).not.toBe(second.id);
    }
  });

  it("respects per-player pairing exclusions in both directions", () => {
    const players = makeTestPlayers(4);
    players[0].exclusions = [players[1].id];

    for (let i = 0; i < 120; i++) {
      const { first, second } = selectPair(players, createRng(`ex${i}`), {
        currentRound: i,
      });
      const ids = [first.id, second.id].sort().join("|");
      expect(ids).not.toBe([players[0].id, players[1].id].sort().join("|"));
    }
  });

  it("refuses a pair round when only one player is available", () => {
    const players = makeTestPlayers(3);
    players[1].isActive = false;
    players[2].isActive = false;
    expect(() =>
      selectPair(players, createRng("solo"), { currentRound: 1 }),
    ).toThrow(SelectionError);
  });

  it("reports when no compatible pair exists under couples-only rules", () => {
    const players = makeTestPlayers(3);
    players.forEach((p) => (p.preferences.canBePairedWithAnyone = false));
    expect(
      hasViablePair(players, { currentRound: 1, couplesOnly: true }),
    ).toBe(false);
    expect(hasViablePair(players, { currentRound: 1 })).toBe(true);
  });

  it("spreads selections reasonably across a long session", () => {
    let players = makeTestPlayers(5);
    const counts: Record<string, number> = {};

    for (let round = 1; round <= 200; round++) {
      const picked = selectPlayer(players, createRng(`long-${round}`), {
        currentRound: round,
      });
      counts[picked.name] = (counts[picked.name] ?? 0) + 1;
      players = recordSelection(players, [picked.id], round);
    }

    const values = Object.values(counts);
    const min = Math.min(...values);
    const max = Math.max(...values);
    // Weighted, not guaranteed — but the spread should stay tight.
    expect(values).toHaveLength(5);
    expect(max - min).toBeLessThan(40);
  });

  it("almost never picks the same player twice in a row", () => {
    let players = makeTestPlayers(4);
    let previous: string | null = null;
    let backToBack = 0;

    for (let round = 1; round <= 300; round++) {
      const picked = selectPlayer(players, createRng(`b2b-${round}`), {
        currentRound: round,
      });
      if (picked.id === previous) backToBack += 1;
      previous = picked.id;
      players = recordSelection(players, [picked.id], round);
    }

    expect(backToBack / 300).toBeLessThan(0.12);
  });

  it("records selection bookkeeping", () => {
    const players = makeTestPlayers(3);
    const updated = recordSelection(players, [players[0].id], 7);
    expect(updated[0].selectionCount).toBe(1);
    expect(updated[0].lastSelectedRound).toBe(7);
    expect(updated[1].selectionCount).toBe(0);
    expect(updated[1].lastSelectedRound).toBeNull();
  });

  it("caps pairing history length", () => {
    let history: string[] = [];
    for (let i = 0; i < 40; i++) {
      history = appendPairing(history, [`a${i}`, `b${i}`], 24);
    }
    expect(history).toHaveLength(24);
  });

  it("ignores single-player selections in pairing history", () => {
    expect(appendPairing([], ["only"])).toEqual([]);
  });
});
