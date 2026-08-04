import type { Audience, Challenge, ChallengePack } from "@/types/challenge";
import { partyStarterPack } from "./standard/party-starter";
import { bestFriendsPack } from "./standard/best-friends";
import { chaosPack } from "./standard/chaos";
import { gameNightPack } from "./standard/game-night";
import { couplesLightPack } from "./standard/couples-light";
import { familyFriendlyPack } from "./standard/family-friendly";
import { afterDarkFlirtyPack } from "./after-dark/flirty";
import { afterDarkSpicyPack } from "./after-dark/spicy";
import { afterDarkVerySpicyPack } from "./after-dark/very-spicy";

export const STANDARD_PACKS: ChallengePack[] = [
  partyStarterPack,
  bestFriendsPack,
  chaosPack,
  gameNightPack,
  couplesLightPack,
  familyFriendlyPack,
];

export const ADULT_PACKS: ChallengePack[] = [
  afterDarkFlirtyPack,
  afterDarkSpicyPack,
  afterDarkVerySpicyPack,
];

export const BUILT_IN_PACKS: ChallengePack[] = [
  ...STANDARD_PACKS,
  ...ADULT_PACKS,
];

/**
 * Packs available for a given audience. Adult packs are unreachable unless the
 * session audience is explicitly "adult" — this is the single source of truth
 * for that separation.
 */
export function packsForAudience(
  audience: Audience,
  customPacks: ChallengePack[] = [],
): ChallengePack[] {
  const all = [...BUILT_IN_PACKS, ...customPacks];
  if (audience === "adult") return all;
  return all.filter((p) => p.audience === "standard");
}

export function packById(
  id: string,
  customPacks: ChallengePack[] = [],
): ChallengePack | undefined {
  return [...BUILT_IN_PACKS, ...customPacks].find((p) => p.id === id);
}

/** Flattens the selected packs into a challenge pool, filtered by audience. */
export function buildChallengePool(
  packIds: string[],
  audience: Audience,
  customPacks: ChallengePack[] = [],
): Challenge[] {
  const available = packsForAudience(audience, customPacks);
  const selected = available.filter((p) => packIds.includes(p.id));
  const packs = selected.length > 0 ? selected : available.slice(0, 1);

  const seen = new Set<string>();
  const out: Challenge[] = [];
  for (const pack of packs) {
    for (const challenge of pack.challenges) {
      // Belt and braces: adult challenges can never leak into a standard game.
      if (challenge.audience === "adult" && audience !== "adult") continue;
      if (seen.has(challenge.id)) continue;
      seen.add(challenge.id);
      out.push(challenge);
    }
  }
  return out;
}

export const ADULT_PACK_BY_INTENSITY: Record<string, string[]> = {
  flirty: ["ad-flirty"],
  spicy: ["ad-flirty", "ad-spicy"],
  "very-spicy": ["ad-flirty", "ad-spicy", "ad-very-spicy"],
  custom: [],
};
