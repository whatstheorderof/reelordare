/**
 * Deterministic, seedable PRNG utilities.
 *
 * The game never derives a result from an animation. A result is generated
 * first (from a stored seed), persisted, and only then are the reels/bottle
 * animated toward it. That makes every round reproducible in tests.
 */

/** xmur3 string hash → 32-bit seed generator. */
function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

/** mulberry32 PRNG — fast, small, good enough for a party game. */
function mulberry32(a: number): () => number {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = {
  /** Float in [0, 1). */
  next: () => number;
  /** Integer in [min, max] inclusive. */
  int: (min: number, max: number) => number;
  /** Uniformly picks one element. Throws on an empty array. */
  pick: <T>(items: readonly T[]) => T;
  /** Picks using non-negative weights aligned by index. */
  weighted: <T>(items: readonly T[], weights: readonly number[]) => T;
  /** Returns a new shuffled array (Fisher–Yates). */
  shuffle: <T>(items: readonly T[]) => T[];
  /** True with the given probability. */
  chance: (p: number) => boolean;
  /** Float in [min, max). */
  float: (min: number, max: number) => number;
};

export function createRng(seed: string): Rng {
  const seedFn = xmur3(seed);
  const next = mulberry32(seedFn());

  const int = (min: number, max: number) => {
    if (max < min) [min, max] = [max, min];
    return Math.floor(next() * (max - min + 1)) + min;
  };

  const pick = <T,>(items: readonly T[]): T => {
    if (items.length === 0) {
      throw new Error("createRng.pick: cannot pick from an empty array");
    }
    return items[int(0, items.length - 1)];
  };

  const weighted = <T,>(items: readonly T[], weights: readonly number[]): T => {
    if (items.length === 0) {
      throw new Error("createRng.weighted: cannot pick from an empty array");
    }
    if (items.length !== weights.length) {
      throw new Error("createRng.weighted: items and weights length mismatch");
    }
    const safe = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 0));
    const total = safe.reduce((a, b) => a + b, 0);
    if (total <= 0) return pick(items);
    let roll = next() * total;
    for (let i = 0; i < items.length; i++) {
      roll -= safe[i];
      if (roll <= 0) return items[i];
    }
    return items[items.length - 1];
  };

  const shuffle = <T,>(items: readonly T[]): T[] => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  return {
    next,
    int,
    pick,
    weighted,
    shuffle,
    chance: (p: number) => next() < p,
    float: (min: number, max: number) => min + next() * (max - min),
  };
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Cryptographically-sourced session seed, with a safe non-browser fallback. */
export function generateSeed(length = 12): string {
  const bytes = new Uint8Array(length);
  const cryptoObj =
    typeof globalThis !== "undefined"
      ? (globalThis.crypto as Crypto | undefined)
      : undefined;

  if (cryptoObj?.getRandomValues) {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

/** Stable per-round seed so a round can be replayed exactly. */
export function roundSeed(sessionSeed: string, round: number, salt = ""): string {
  return `${sessionSeed}:${round}${salt ? `:${salt}` : ""}`;
}

export function generateId(prefix = "id"): string {
  return `${prefix}_${generateSeed(10).toLowerCase()}`;
}
