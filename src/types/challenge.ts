export type ChallengeCategory =
  | "truth"
  | "dare"
  | "icebreaker"
  | "performance"
  | "trivia"
  | "reaction"
  | "vote"
  | "team"
  | "couples"
  | "after-dark";

export type Audience = "standard" | "adult";

export type ParticipantType = "solo" | "pair" | "team" | "everyone";

export type Intensity = 1 | 2 | 3 | 4;

export type Challenge = {
  id: string;
  /**
   * Prompt text. Supports the tokens {p1}, {p2} and {team} which are replaced
   * with player / team names at reveal time.
   */
  text: string;
  category: ChallengeCategory;
  audience: Audience;
  participantType: ParticipantType;
  intensity: Intensity;
  durationSeconds?: number;
  requiresPhysicalContact: boolean;
  requiresRomanticInteraction: boolean;
  includesDrinking: boolean;
  allowsSkip: boolean;
  minimumPlayers: number;
  maximumPlayers: number;
  tags: string[];
};

export type ChallengePack = {
  id: string;
  title: string;
  description: string;
  audience: Audience;
  /** Emoji used as the pack's icon. */
  icon: string;
  /** True for packs authored by the user in /custom-packs. */
  isCustom?: boolean;
  minimumPlayers: number;
  maximumPlayers: number;
  challenges: Challenge[];
};

export const CATEGORY_LABELS: Record<ChallengeCategory, string> = {
  truth: "Truth",
  dare: "Dare",
  icebreaker: "Icebreaker",
  performance: "Performance",
  trivia: "Trivia",
  reaction: "Reaction",
  vote: "Vote",
  team: "Team",
  couples: "Couples",
  "after-dark": "After Dark",
};

export const INTENSITY_LABELS: Record<Intensity, string> = {
  1: "Easy",
  2: "Medium",
  3: "Hard",
  4: "Extreme",
};

/** Defaults applied when authoring a challenge so pack files stay terse. */
export const CHALLENGE_DEFAULTS = {
  audience: "standard" as Audience,
  participantType: "solo" as ParticipantType,
  intensity: 1 as Intensity,
  requiresPhysicalContact: false,
  requiresRomanticInteraction: false,
  includesDrinking: false,
  allowsSkip: true,
  minimumPlayers: 2,
  maximumPlayers: 8,
  tags: [] as string[],
};
