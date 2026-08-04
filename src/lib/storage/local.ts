/**
 * Thin, failure-tolerant wrapper around localStorage.
 *
 * Private browsing modes and locked-down browsers can throw on access, so
 * every call degrades to an in-memory map rather than crashing the game.
 */

const memory = new Map<string, string>();
let warned = false;

export const STORAGE_KEYS = {
  session: "ror:session:v1",
  settings: "ror:settings:v1",
  savedGroups: "ror:groups:v1",
  customPacks: "ror:packs:v1",
  adultConfirmed: "ror:adult-session",
} as const;

function available(): boolean {
  try {
    if (typeof window === "undefined") return false;
    const probe = "__ror_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    if (!warned && typeof console !== "undefined") {
      warned = true;
      console.warn(
        "Reel or Dare: local storage is unavailable, so settings and saved games will not persist after you close this tab.",
      );
    }
    return false;
  }
}

export function readRaw(key: string): string | null {
  if (!available()) return memory.get(key) ?? null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

export function writeRaw(key: string, value: string): void {
  memory.set(key, value);
  if (!available()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* quota or permissions — the in-memory copy still works this session */
  }
}

export function removeRaw(key: string): void {
  memory.delete(key);
  if (!available()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function readJson<T>(key: string): T | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    // Corrupted entry: clear it so the app can recover on the next load.
    removeRaw(key);
    return null;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    writeRaw(key, JSON.stringify(value));
  } catch {
    /* ignore circular / oversized payloads */
  }
}

/** Session-scoped storage, used for the After Dark confirmation. */
export function readSession(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage.getItem(key);
  } catch {
    return memory.get(`session:${key}`) ?? null;
  }
}

export function writeSession(key: string, value: string): void {
  memory.set(`session:${key}`, value);
  try {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function clearSession(key: string): void {
  memory.delete(`session:${key}`);
  try {
    if (typeof window === "undefined") return;
    window.sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
