import { describe, expect, it } from "vitest";
import { createRng, generateSeed, roundSeed } from "@/lib/game/seeded-random";

describe("seeded randomness", () => {
  it("produces identical sequences for the same seed", () => {
    const a = createRng("reel-or-dare");
    const b = createRng("reel-or-dare");
    const seqA = Array.from({ length: 24 }, () => a.next());
    const seqB = Array.from({ length: 24 }, () => b.next());
    expect(seqA).toEqual(seqB);
  });

  it("produces different sequences for different seeds", () => {
    const a = createRng("seed-one");
    const b = createRng("seed-two");
    const seqA = Array.from({ length: 12 }, () => a.next());
    const seqB = Array.from({ length: 12 }, () => b.next());
    expect(seqA).not.toEqual(seqB);
  });

  it("keeps floats inside [0, 1)", () => {
    const rng = createRng("bounds");
    for (let i = 0; i < 500; i++) {
      const v = rng.next();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("keeps ints inside the inclusive range", () => {
    const rng = createRng("ints");
    for (let i = 0; i < 500; i++) {
      const v = rng.int(3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
      expect(Number.isInteger(v)).toBe(true);
    }
  });

  it("shuffles without losing or duplicating elements", () => {
    const rng = createRng("shuffle");
    const input = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = rng.shuffle(input);
    expect(out).toHaveLength(input.length);
    expect([...out].sort((a, b) => a - b)).toEqual(input);
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); // input untouched
  });

  it("respects weights", () => {
    const rng = createRng("weights");
    const counts = { a: 0, b: 0 };
    for (let i = 0; i < 2000; i++) {
      counts[rng.weighted(["a", "b"] as const, [9, 1])] += 1;
    }
    expect(counts.a).toBeGreaterThan(counts.b * 4);
  });

  it("falls back to a uniform pick when all weights are zero", () => {
    const rng = createRng("zero-weights");
    const picked = rng.weighted(["a", "b", "c"], [0, 0, 0]);
    expect(["a", "b", "c"]).toContain(picked);
  });

  it("throws on an empty pool rather than returning undefined", () => {
    const rng = createRng("empty");
    expect(() => rng.pick([])).toThrow();
  });

  it("generates seeds of the requested length", () => {
    expect(generateSeed(12)).toHaveLength(12);
    expect(generateSeed(6)).toHaveLength(6);
  });

  it("derives a stable per-round seed", () => {
    expect(roundSeed("ABC", 4)).toBe("ABC:4");
    expect(roundSeed("ABC", 4)).toBe(roundSeed("ABC", 4));
    expect(roundSeed("ABC", 4)).not.toBe(roundSeed("ABC", 5));
  });
});
