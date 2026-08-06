"use client";

import { useEffect } from "react";
import { getTheme } from "@/data/themes/themes";
import { useSettingsStore } from "@/store/settings-store";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useGameSession } from "@/hooks/useGameSession";

/**
 * Applies the active theme's custom properties to <html> and keeps the
 * reduced-motion flag in sync. Also boots session hydration exactly once.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeId = useSettingsStore((s) => s.settings.theme);
  useGameSession();
  useReducedMotion();

  useEffect(() => {
    const theme = getTheme(themeId);
    const root = document.documentElement;
    for (const [key, value] of Object.entries(theme.tokens)) {
      root.style.setProperty(key, value);
    }
    root.dataset.theme = theme.id;
    // Drives the light-scheme CSS overrides and native form-control colours.
    root.dataset.scheme = theme.scheme;
    root.style.colorScheme = theme.scheme;

    const meta = document.querySelector('meta[name="theme-color"]');
    const base = theme.tokens["--ror-base"];
    if (meta && base) {
      meta.setAttribute("content", `rgb(${base.split(" ").join(",")})`);
    }
  }, [themeId]);

  return <>{children}</>;
}
