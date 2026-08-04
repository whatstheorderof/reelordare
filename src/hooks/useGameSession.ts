"use client";

import { useEffect } from "react";
import { useGameStore } from "@/store/game-store";
import { useSettingsStore } from "@/store/settings-store";

/**
 * Wires the persisted settings into the game store and keeps the active
 * session saved so a refresh never destroys a game in progress.
 */
export function useGameSession() {
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const settings = useSettingsStore((s) => s.settings);
  const customPacks = useSettingsStore((s) => s.customPacks);
  const settingsHydrated = useSettingsStore((s) => s.hydrated);

  const hydrateGame = useGameStore((s) => s.hydrate);
  const applySettings = useGameStore((s) => s.applySettings);
  const setCustomPacks = useGameStore((s) => s.setCustomPacks);
  const persist = useGameStore((s) => s.persist);
  const status = useGameStore((s) => s.status);

  useEffect(() => {
    hydrateSettings();
    hydrateGame();
  }, [hydrateSettings, hydrateGame]);

  useEffect(() => {
    if (!settingsHydrated) return;
    applySettings(settings);
    setCustomPacks(customPacks);
  }, [settingsHydrated, settings, customPacks, applySettings, setCustomPacks]);

  // Save on tab hide as well as on state change — mobile browsers frequently
  // kill backgrounded tabs without firing unload.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onHide = () => {
      if (document.visibilityState === "hidden") persist();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", persist);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", persist);
    };
  }, [persist]);

  useEffect(() => {
    if (status !== "setup") persist();
  }, [status, persist]);
}
