"use client";

import { useCallback, useEffect } from "react";
import { audioEngine, vibrate, type SoundName } from "@/lib/audio/engine";
import { useSettingsStore } from "@/store/settings-store";

/**
 * Audio access for components. The context is unlocked lazily on the first
 * real user gesture, so nothing plays before the user interacts with the page.
 */
export function useAudio() {
  const audio = useSettingsStore((s) => s.settings.audio);
  const vibrationEnabled = useSettingsStore((s) => s.settings.vibration);

  useEffect(() => {
    audioEngine.setSettings(audio);
  }, [audio]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const unlock = () => {
      audioEngine.unlock();
      audioEngine.setSettings(useSettingsStore.getState().settings.audio);
    };
    const opts = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", unlock, opts);
    window.addEventListener("keydown", unlock, opts);
    window.addEventListener("touchstart", unlock, opts);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("touchstart", unlock);
    };
  }, []);

  const play = useCallback((name: SoundName) => {
    audioEngine.unlock();
    audioEngine.play(name);
  }, []);

  const buzz = useCallback(
    (pattern: number | number[]) => vibrate(pattern, vibrationEnabled),
    [vibrationEnabled],
  );

  const startReelLoop = useCallback(() => audioEngine.startReelLoop(), []);
  const startBottleSpin = useCallback(
    (ms: number) => audioEngine.startBottleSpin(ms),
    [],
  );

  return { play, buzz, startReelLoop, startBottleSpin };
}
