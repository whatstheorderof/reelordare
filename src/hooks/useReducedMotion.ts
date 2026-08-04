"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "@/store/settings-store";

/**
 * Resolves the effective reduced-motion preference: the in-app setting wins,
 * falling back to the OS-level `prefers-reduced-motion` media query.
 */
export function useReducedMotion(): boolean {
  const setting = useSettingsStore((s) => s.settings.reducedMotion);
  const [systemPrefers, setSystemPrefers] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setSystemPrefers(query.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemPrefers(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const reduced = setting === "system" ? systemPrefers : setting;

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.reducedMotion = String(reduced);
  }, [reduced]);

  return reduced;
}

/** Scales an animation duration down when reduced motion is active. */
export function motionDuration(ms: number, reduced: boolean): number {
  return reduced ? Math.min(ms, Math.max(120, ms * 0.25)) : ms;
}
