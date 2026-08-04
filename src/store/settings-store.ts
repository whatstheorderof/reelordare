"use client";

import { create } from "zustand";
import type { ChallengePack } from "@/types/challenge";
import type { GameSettings } from "@/types/game";
import { DEFAULT_SETTINGS } from "@/types/game";
import type { Player } from "@/types/player";
import {
  STORAGE_KEYS,
  readJson,
  writeJson,
  removeRaw,
} from "@/lib/storage/local";
import { gameSettingsSchema, challengePackSchema } from "@/lib/validation/schemas";
import type { ThemeId } from "@/data/themes/themes";

export type SavedGroup = {
  id: string;
  name: string;
  savedAt: number;
  players: Player[];
};

type SettingsState = {
  settings: GameSettings;
  customPacks: ChallengePack[];
  savedGroups: SavedGroup[];
  hydrated: boolean;

  hydrate: () => void;
  update: (patch: Partial<GameSettings>) => void;
  setTheme: (theme: ThemeId) => void;
  resetSettings: () => void;

  upsertPack: (pack: ChallengePack) => void;
  deletePack: (packId: string) => void;

  saveGroup: (group: SavedGroup) => void;
  deleteGroup: (id: string) => void;
};

function persistSettings(settings: GameSettings) {
  writeJson(STORAGE_KEYS.settings, settings);
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  customPacks: [],
  savedGroups: [],
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return;

    const rawSettings = readJson<unknown>(STORAGE_KEYS.settings);
    let settings = DEFAULT_SETTINGS;
    if (rawSettings) {
      const parsed = gameSettingsSchema.safeParse(rawSettings);
      if (parsed.success) {
        settings = { ...DEFAULT_SETTINGS, ...(parsed.data as GameSettings) };
      } else {
        removeRaw(STORAGE_KEYS.settings);
      }
    }

    const rawPacks = readJson<unknown[]>(STORAGE_KEYS.customPacks) ?? [];
    const customPacks: ChallengePack[] = [];
    for (const p of rawPacks) {
      const parsed = challengePackSchema.safeParse(p);
      if (parsed.success) {
        customPacks.push({ ...(parsed.data as ChallengePack), isCustom: true });
      }
    }

    const savedGroups = readJson<SavedGroup[]>(STORAGE_KEYS.savedGroups) ?? [];

    set({ settings, customPacks, savedGroups, hydrated: true });
  },

  update: (patch) => {
    const settings = { ...get().settings, ...patch };
    persistSettings(settings);
    set({ settings });
  },

  setTheme: (theme) => {
    get().update({ theme });
  },

  resetSettings: () => {
    persistSettings(DEFAULT_SETTINGS);
    set({ settings: DEFAULT_SETTINGS });
  },

  upsertPack: (pack) => {
    const next = [...get().customPacks];
    const index = next.findIndex((p) => p.id === pack.id);
    const stamped = { ...pack, isCustom: true };
    if (index >= 0) next[index] = stamped;
    else next.push(stamped);
    writeJson(STORAGE_KEYS.customPacks, next);
    set({ customPacks: next });
  },

  deletePack: (packId) => {
    const next = get().customPacks.filter((p) => p.id !== packId);
    writeJson(STORAGE_KEYS.customPacks, next);
    set({ customPacks: next });
    const settings = get().settings;
    if (settings.packIds.includes(packId)) {
      get().update({ packIds: settings.packIds.filter((id) => id !== packId) });
    }
  },

  saveGroup: (group) => {
    const next = [
      group,
      ...get().savedGroups.filter((g) => g.id !== group.id),
    ].slice(0, 8);
    writeJson(STORAGE_KEYS.savedGroups, next);
    set({ savedGroups: next });
  },

  deleteGroup: (id) => {
    const next = get().savedGroups.filter((g) => g.id !== id);
    writeJson(STORAGE_KEYS.savedGroups, next);
    set({ savedGroups: next });
  },
}));
