import type { Challenge, ChallengeCategory, Audience } from "./challenge";
import type { Player } from "./player";
import type { ThemeId } from "@/data/themes/themes";

export type GameMode = "reels" | "bottle" | "hybrid" | "group";

export type GameFormat = "quick" | "full" | "endless" | "elimination" | "custom";

export type BottleSubMode =
  | "traditional"
  | "truth-or-dare"
  | "double"
  | "pass"
  | "rapid-fire"
  | "elimination";

export type RoundType =
  | "solo"
  | "pair"
  | "versus"
  | "team"
  | "everyone"
  | "vote"
  | "wildcard";

export type WildcardEffect =
  | "reverse-order"
  | "everyone-joins"
  | "double-challenge"
  | "swap-players"
  | "choose-opponent"
  | "reroll"
  | "team-switch";

export type GameStatus =
  | "setup"
  | "ready"
  | "spinning"
  | "result"
  | "paused"
  | "complete";

export type ReelCount = 3 | 4 | 5;

/** One slot on a reel strip. */
export type ReelSymbol = {
  key: string;
  label: string;
  sublabel?: string;
  colour?: string;
  emoji?: string;
};

export type ReelKind =
  | "player1"
  | "player2"
  | "category"
  | "challenge"
  | "difficulty"
  | "modifier";

export type SpinResult = {
  roundNumber: number;
  seed: string;
  roundType: RoundType;
  selectedPlayerIds: string[];
  teams?: { a: string[]; b: string[] };
  challenge: Challenge;
  modifier?: Modifier | null;
  wildcard?: WildcardEffect | null;
  /** Ordered reel definitions used to animate toward this result. */
  reels: { kind: ReelKind; symbols: ReelSymbol[]; targetIndex: number }[];
};

export type Modifier = {
  id: string;
  label: string;
  description: string;
  /** Overrides the challenge timer when present. */
  durationSeconds?: number;
  scoreBonus?: number;
};

export type RoundOutcome = "completed" | "skipped" | "rerolled" | "eliminated";

export type RoundResult = {
  roundNumber: number;
  roundType: RoundType;
  playerIds: string[];
  challengeId: string;
  challengeText: string;
  outcome: RoundOutcome;
  pointsAwarded: Record<string, number>;
  timestamp: number;
};

export type AdultIntensityPreset = "flirty" | "spicy" | "very-spicy" | "custom";

export type SafetySettings = {
  allowPhysicalContact: boolean;
  allowRomantic: boolean;
  allowPersonalQuestions: boolean;
  allowDrinking: boolean;
  allowPairChallenges: boolean;
  couplesOnlyPairings: boolean;
  randomPairings: boolean;
  allowUserCreatedAdultPrompts: boolean;
};

export type GameSettings = {
  theme: ThemeId;
  bottleCosmetic: string;
  reelCountPreference: "auto" | ReelCount;
  enabledCategories: ChallengeCategory[];
  maxIntensity: 1 | 2 | 3 | 4;
  allowRepeats: boolean;
  scoringEnabled: boolean;
  unlimitedSkips: boolean;
  fairnessAssist: boolean;
  bottleFairnessAssist: boolean;
  allowSelfSelection: boolean;
  reducedMotion: boolean | "system";
  vibration: boolean;
  packIds: string[];
  bottleSubMode: BottleSubMode;
  useTwoBottlesInHybrid: boolean;
  eliminationEveryNRounds: number;
  safety: SafetySettings;
  adultIntensity: AdultIntensityPreset;
  audio: AudioSettings;
};

export type AudioSettings = {
  master: number;
  music: number;
  effects: number;
  muted: boolean;
  reducedIntensity: boolean;
};

export type GameState = {
  sessionId: string;
  audience: Audience;
  mode: GameMode;
  format: GameFormat;
  players: Player[];
  currentRound: number;
  totalRounds: number | null;
  activePlayerId: string | null;
  selectedPlayerIds: string[];
  selectedChallenge: Challenge | null;
  currentResult: SpinResult | null;
  history: RoundResult[];
  settings: GameSettings;
  status: GameStatus;
  /** Ordered pairing keys ("a|b") used to penalise repeat pairings. */
  pairingHistory: string[];
  recentChallengeIds: string[];
  scores: Record<string, number>;
  eliminatedPlayerIds: string[];
  startedAt: number | null;
  version: number;
};

export const ALL_CATEGORIES: ChallengeCategory[] = [
  "truth",
  "dare",
  "icebreaker",
  "performance",
  "trivia",
  "reaction",
  "vote",
  "team",
  "couples",
  "after-dark",
];

export const STANDARD_CATEGORIES: ChallengeCategory[] = ALL_CATEGORIES.filter(
  (c) => c !== "after-dark",
);

export const DEFAULT_SAFETY: SafetySettings = {
  allowPhysicalContact: false,
  allowRomantic: false,
  allowPersonalQuestions: true,
  allowDrinking: false,
  allowPairChallenges: true,
  couplesOnlyPairings: false,
  randomPairings: true,
  allowUserCreatedAdultPrompts: false,
};

export const DEFAULT_AUDIO: AudioSettings = {
  master: 0.8,
  music: 0.35,
  effects: 0.9,
  muted: false,
  reducedIntensity: false,
};

export const DEFAULT_SETTINGS: GameSettings = {
  theme: "neon-arcade",
  bottleCosmetic: "glass",
  reelCountPreference: "auto",
  enabledCategories: STANDARD_CATEGORIES,
  maxIntensity: 3,
  allowRepeats: false,
  scoringEnabled: false,
  unlimitedSkips: true,
  fairnessAssist: true,
  bottleFairnessAssist: true,
  allowSelfSelection: false,
  reducedMotion: "system",
  vibration: true,
  packIds: ["party-starter"],
  bottleSubMode: "truth-or-dare",
  useTwoBottlesInHybrid: false,
  eliminationEveryNRounds: 3,
  safety: DEFAULT_SAFETY,
  adultIntensity: "flirty",
  audio: DEFAULT_AUDIO,
};

export const FORMAT_ROUNDS: Record<GameFormat, number | null> = {
  quick: 10,
  full: 25,
  endless: null,
  elimination: null,
  custom: 15,
};

export const MODE_LABELS: Record<GameMode, string> = {
  reels: "Reel Mode",
  bottle: "Spin the Bottle",
  hybrid: "Bottle + Reels",
  group: "Group Party",
};

export const ROUND_TYPE_LABELS: Record<RoundType, string> = {
  solo: "Solo Pick",
  pair: "Pair Up",
  versus: "Versus",
  team: "Team Split",
  everyone: "Everyone Plays",
  vote: "Group Vote",
  wildcard: "Wildcard",
};
