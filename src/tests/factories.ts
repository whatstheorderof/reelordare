import type { Player } from "@/types/player";
import { DEFAULT_PREFERENCES, PLAYER_COLOURS, initialsFor } from "@/types/player";
import type { GameSettings } from "@/types/game";
import { DEFAULT_SETTINGS, STANDARD_CATEGORIES } from "@/types/game";

export function makeTestPlayer(
  name: string,
  index = 0,
  overrides: Partial<Player> = {},
): Player {
  return {
    id: `p-${name.toLowerCase()}`,
    name,
    avatarType: "initials",
    avatarValue: initialsFor(name),
    colour: PLAYER_COLOURS[index % PLAYER_COLOURS.length],
    isActive: true,
    selectionCount: 0,
    lastSelectedRound: null,
    skipTokensUsed: 0,
    exclusions: [],
    preferences: { ...DEFAULT_PREFERENCES },
    ...overrides,
  };
}

export function makeTestPlayers(count: number): Player[] {
  const names = ["Maya", "Alex", "Sam", "Jamie", "Emma", "Noor", "Rio", "Kit"];
  return Array.from({ length: count }, (_, i) =>
    makeTestPlayer(names[i] ?? `P${i}`, i),
  );
}

export function testSettings(overrides: Partial<GameSettings> = {}): GameSettings {
  return {
    ...DEFAULT_SETTINGS,
    enabledCategories: [...STANDARD_CATEGORIES],
    maxIntensity: 4,
    packIds: ["party-starter", "chaos", "game-night"],
    ...overrides,
  };
}
