import type {
  Challenge,
  ChallengeCategory,
  Audience,
  Intensity,
  ParticipantType,
} from "@/types/challenge";
import { CHALLENGE_DEFAULTS } from "@/types/challenge";

type Overrides = Partial<Omit<Challenge, "id" | "text" | "category">>;

/**
 * Terse authoring helper. Ids are namespaced per pack so two packs can never
 * collide, and defaults keep the pack files readable.
 */
export function makeChallenge(
  packId: string,
  index: number,
  category: ChallengeCategory,
  text: string,
  overrides: Overrides = {},
): Challenge {
  return {
    ...CHALLENGE_DEFAULTS,
    id: `${packId}-${String(index).padStart(3, "0")}`,
    text,
    category,
    ...overrides,
  };
}

export function packBuilder(packId: string, audience: Audience = "standard") {
  let index = 0;
  return (
    category: ChallengeCategory,
    text: string,
    overrides: Overrides = {},
  ): Challenge => {
    index += 1;
    return makeChallenge(packId, index, category, text, {
      audience,
      ...overrides,
    });
  };
}

/** Convenience shorthands used across the pack files. */
export const solo: ParticipantType = "solo";
export const pair: ParticipantType = "pair";
export const team: ParticipantType = "team";
export const everyone: ParticipantType = "everyone";

export const easy: Intensity = 1;
export const medium: Intensity = 2;
export const hard: Intensity = 3;
export const extreme: Intensity = 4;
