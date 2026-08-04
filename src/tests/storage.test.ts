import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  STORAGE_KEYS,
  readJson,
  readRaw,
  removeRaw,
  writeJson,
  writeRaw,
} from "@/lib/storage/local";
import { savedSessionSchema } from "@/lib/validation/schemas";
import { DEFAULT_SETTINGS } from "@/types/game";
import { makeTestPlayers } from "./factories";

/** Minimal in-memory localStorage stand-in. */
function installStorage(impl?: Partial<Storage>) {
  const data = new Map<string, string>();
  const store: Storage = {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => Array.from(data.keys())[i] ?? null,
    removeItem: (k) => {
      data.delete(k);
    },
    setItem: (k, v) => {
      data.set(k, v);
    },
    ...impl,
  };
  vi.stubGlobal("window", { localStorage: store, sessionStorage: store });
  return store;
}

const validSession = () => ({
  sessionId: "s_test",
  audience: "standard" as const,
  mode: "reels" as const,
  format: "quick" as const,
  players: makeTestPlayers(3),
  currentRound: 4,
  totalRounds: 10,
  activePlayerId: null,
  selectedPlayerIds: [],
  history: [],
  settings: DEFAULT_SETTINGS,
  status: "ready" as const,
  pairingHistory: [],
  recentChallengeIds: [],
  scores: {},
  eliminatedPlayerIds: [],
  startedAt: 1,
  version: 1,
});

describe("local storage wrapper", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("round-trips JSON", () => {
    installStorage();
    writeJson("k", { a: 1 });
    expect(readJson<{ a: number }>("k")).toEqual({ a: 1 });
  });

  it("returns null for a missing key", () => {
    installStorage();
    expect(readJson("nope")).toBeNull();
  });

  it("clears and recovers from a corrupted entry", () => {
    installStorage();
    writeRaw("broken", "{ not json");
    expect(readJson("broken")).toBeNull();
    expect(readRaw("broken")).toBeNull();
  });

  it("falls back to memory when storage throws", () => {
    installStorage({
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      getItem: () => {
        throw new Error("SecurityError");
      },
    });
    writeJson("k", { a: 2 });
    // The in-memory copy still serves reads for this session.
    expect(readJson<{ a: number }>("k")).toEqual({ a: 2 });
  });

  it("survives having no window at all (server render)", () => {
    vi.stubGlobal("window", undefined);
    expect(() => writeJson("k", { a: 1 })).not.toThrow();
    expect(readJson<{ a: number }>("k")).toEqual({ a: 1 });
  });

  it("removes keys", () => {
    installStorage();
    writeJson("k", 1);
    removeRaw("k");
    expect(readJson("k")).toBeNull();
  });
});

describe("session persistence", () => {
  it("accepts a well-formed saved session", () => {
    expect(savedSessionSchema.safeParse(validSession()).success).toBe(true);
  });

  it("rejects a session missing required fields", () => {
    const broken = { ...validSession() } as Record<string, unknown>;
    delete broken.players;
    expect(savedSessionSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects a session with an unknown status", () => {
    const broken = { ...validSession(), status: "wat" };
    expect(savedSessionSchema.safeParse(broken).success).toBe(false);
  });

  it("rejects a session with a malformed player", () => {
    const session = validSession();
    const broken = {
      ...session,
      players: [{ ...session.players[0], name: "" }],
    };
    expect(savedSessionSchema.safeParse(broken).success).toBe(false);
  });

  it("uses a stable storage key", () => {
    expect(STORAGE_KEYS.session).toBe("ror:session:v1");
  });
});
