"use client";

import { useCallback, useEffect, useState } from "react";
import { readJson, writeJson, removeRaw } from "@/lib/storage/local";

/**
 * State backed by localStorage, resilient to unavailable or corrupted storage.
 * Reads happen after mount so server and client markup always match.
 */
export function useLocalStorage<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(fallback);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readJson<T>(key);
    if (stored !== null) setValue(stored);
    setReady(true);
  }, [key]);

  const update = useCallback(
    (next: T | ((current: T) => T)) => {
      setValue((current) => {
        const resolved =
          typeof next === "function" ? (next as (c: T) => T)(current) : next;
        writeJson(key, resolved);
        return resolved;
      });
    },
    [key],
  );

  const clear = useCallback(() => {
    removeRaw(key);
    setValue(fallback);
  }, [key, fallback]);

  return { value, setValue: update, clear, ready };
}
