import type {
  Audience,
  Challenge,
  ChallengeCategory,
  ParticipantType,
} from "@/types/challenge";
import type { Player } from "@/types/player";
import type { GameSettings, RoundType } from "@/types/game";

export type FilterContext = {
  audience: Audience;
  playerCount: number;
  /** Players taking part in this specific round. */
  participants: Player[];
  roundType: RoundType;
  settings: GameSettings;
  recentChallengeIds: string[];
};

export class ChallengeFilterError extends Error {
  readonly hint: string;
  constructor(message: string, hint: string) {
    super(message);
    this.name = "ChallengeFilterError";
    this.hint = hint;
  }
}

const ROUND_PARTICIPANT_TYPES: Record<RoundType, ParticipantType[]> = {
  solo: ["solo"],
  pair: ["pair"],
  versus: ["pair"],
  team: ["team"],
  everyone: ["everyone"],
  vote: ["everyone"],
  wildcard: ["solo", "pair", "everyone"],
};

const ROUND_CATEGORY_HINTS: Partial<Record<RoundType, ChallengeCategory[]>> = {
  vote: ["vote"],
  team: ["team", "trivia", "performance"],
};

/**
 * Hard safety gate. Adult content can only ever be reached when the session
 * audience is explicitly "adult" — there is no other code path to it.
 */
export function isAudienceAllowed(
  challenge: Challenge,
  audience: Audience,
): boolean {
  if (challenge.audience === "adult") return audience === "adult";
  return true;
}

export function passesSafety(
  challenge: Challenge,
  settings: GameSettings,
): boolean {
  const s = settings.safety;
  if (challenge.requiresPhysicalContact && !s.allowPhysicalContact) return false;
  if (challenge.requiresRomanticInteraction && !s.allowRomantic) return false;
  if (challenge.includesDrinking && !s.allowDrinking) return false;
  if (
    challenge.tags.includes("personal") &&
    !s.allowPersonalQuestions
  ) {
    return false;
  }
  return true;
}

export function passesPlayerPreferences(
  challenge: Challenge,
  participants: Player[],
): boolean {
  return participants.every((p) => {
    if (challenge.requiresPhysicalContact && !p.preferences.physicalContactAllowed)
      return false;
    if (
      challenge.requiresRomanticInteraction &&
      !p.preferences.romanticChallengesAllowed
    )
      return false;
    if (challenge.includesDrinking && !p.preferences.drinkingPromptsAllowed)
      return false;
    if (
      challenge.tags.includes("personal") &&
      !p.preferences.personalQuestionsAllowed
    )
      return false;
    return true;
  });
}

export function filterChallenges(
  pool: Challenge[],
  ctx: FilterContext,
): Challenge[] {
  const { settings } = ctx;
  const allowedTypes = ROUND_PARTICIPANT_TYPES[ctx.roundType];
  const enabled = new Set(settings.enabledCategories);

  const base = pool.filter((c) => {
    if (!isAudienceAllowed(c, ctx.audience)) return false;
    if (!allowedTypes.includes(c.participantType)) return false;
    if (!enabled.has(c.category)) return false;
    if (c.intensity > settings.maxIntensity) return false;
    if (ctx.playerCount < c.minimumPlayers) return false;
    if (ctx.playerCount > c.maximumPlayers) return false;
    if (!passesSafety(c, settings)) return false;
    if (!passesPlayerPreferences(c, ctx.participants)) return false;
    return true;
  });

  // Prefer categories that suit the round type, but never hard-fail on them.
  const hints = ROUND_CATEGORY_HINTS[ctx.roundType];
  const shaped =
    hints && base.some((c) => hints.includes(c.category))
      ? base.filter((c) => hints.includes(c.category))
      : base;

  if (settings.allowRepeats) return shaped;

  const unseen = shaped.filter((c) => !ctx.recentChallengeIds.includes(c.id));
  // Fall back to the full set rather than dead-ending the game.
  return unseen.length > 0 ? unseen : shaped;
}

export function requireChallenges(
  pool: Challenge[],
  ctx: FilterContext,
): Challenge[] {
  const result = filterChallenges(pool, ctx);
  if (result.length === 0) {
    throw new ChallengeFilterError(
      "No challenges match the current settings.",
      "Enable more categories, raise the intensity limit, or add another challenge pack.",
    );
  }
  return result;
}

/** Replaces {p1}, {p2} and {team} tokens with real names. */
export function renderChallengeText(
  text: string,
  names: string[],
  teamName?: string,
): string {
  return text
    .replace(/\{p1\}/g, names[0] ?? "Player 1")
    .replace(/\{p2\}/g, names[1] ?? "Player 2")
    .replace(/\{team\}/g, teamName ?? "your team");
}
