import { z } from "zod";

export const audienceSchema = z.enum(["standard", "adult"]);

export const categorySchema = z.enum([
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
]);

export const participantTypeSchema = z.enum(["solo", "pair", "team", "everyone"]);

export const intensitySchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

export const challengeSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(3).max(400),
  category: categorySchema,
  audience: audienceSchema,
  participantType: participantTypeSchema,
  intensity: intensitySchema,
  durationSeconds: z.number().int().min(5).max(600).optional(),
  requiresPhysicalContact: z.boolean(),
  requiresRomanticInteraction: z.boolean(),
  includesDrinking: z.boolean(),
  allowsSkip: z.boolean(),
  minimumPlayers: z.number().int().min(2).max(8),
  maximumPlayers: z.number().int().min(2).max(8),
  tags: z.array(z.string()),
});

export const challengePackSchema = z
  .object({
    id: z
      .string()
      .min(2)
      .max(48)
      .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and hyphens only."),
    title: z.string().min(2).max(60),
    description: z.string().max(200),
    audience: audienceSchema,
    icon: z.string().max(8),
    isCustom: z.boolean().optional(),
    minimumPlayers: z.number().int().min(2).max(8),
    maximumPlayers: z.number().int().min(2).max(8),
    challenges: z.array(challengeSchema).min(1, "A pack needs at least one challenge."),
  })
  .superRefine((pack, ctx) => {
    if (pack.minimumPlayers > pack.maximumPlayers) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Minimum players cannot exceed maximum players.",
        path: ["minimumPlayers"],
      });
    }
    // A standard pack must never smuggle in adult content.
    if (pack.audience === "standard") {
      pack.challenges.forEach((c, i) => {
        if (c.audience === "adult" || c.category === "after-dark") {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message:
              "Adult challenges cannot live in a standard pack. Set the pack audience to adult.",
            path: ["challenges", i, "audience"],
          });
        }
      });
    }
    const ids = new Set<string>();
    pack.challenges.forEach((c, i) => {
      if (ids.has(c.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Duplicate challenge id "${c.id}".`,
          path: ["challenges", i, "id"],
        });
      }
      ids.add(c.id);
      if (c.minimumPlayers > c.maximumPlayers) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Minimum players cannot exceed maximum players.",
          path: ["challenges", i, "minimumPlayers"],
        });
      }
    });
  });

export const playerPreferencesSchema = z.object({
  physicalContactAllowed: z.boolean(),
  romanticChallengesAllowed: z.boolean(),
  drinkingPromptsAllowed: z.boolean(),
  personalQuestionsAllowed: z.boolean(),
  canBePairedWithAnyone: z.boolean(),
});

export const playerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(18),
  avatarType: z.enum(["initials", "emoji", "uploaded"]),
  avatarValue: z.string(),
  colour: z.string(),
  isActive: z.boolean(),
  selectionCount: z.number().int().min(0),
  lastSelectedRound: z.number().int().nullable(),
  skipTokensUsed: z.number().int().min(0),
  exclusions: z.array(z.string()),
  preferences: playerPreferencesSchema,
});

export const safetySettingsSchema = z.object({
  allowPhysicalContact: z.boolean(),
  allowRomantic: z.boolean(),
  allowPersonalQuestions: z.boolean(),
  allowDrinking: z.boolean(),
  allowPairChallenges: z.boolean(),
  couplesOnlyPairings: z.boolean(),
  randomPairings: z.boolean(),
  allowUserCreatedAdultPrompts: z.boolean(),
});

export const audioSettingsSchema = z.object({
  master: z.number().min(0).max(1),
  music: z.number().min(0).max(1),
  effects: z.number().min(0).max(1),
  muted: z.boolean(),
  reducedIntensity: z.boolean(),
});

export const gameSettingsSchema = z.object({
  theme: z.string(),
  bottleCosmetic: z.string(),
  reelCountPreference: z.union([
    z.literal("auto"),
    z.literal(3),
    z.literal(4),
    z.literal(5),
  ]),
  enabledCategories: z.array(categorySchema),
  maxIntensity: intensitySchema,
  allowRepeats: z.boolean(),
  scoringEnabled: z.boolean(),
  unlimitedSkips: z.boolean(),
  fairnessAssist: z.boolean(),
  bottleFairnessAssist: z.boolean(),
  allowSelfSelection: z.boolean(),
  reducedMotion: z.union([z.boolean(), z.literal("system")]),
  vibration: z.boolean(),
  packIds: z.array(z.string()),
  bottleSubMode: z.enum([
    "traditional",
    "truth-or-dare",
    "double",
    "pass",
    "rapid-fire",
    "elimination",
  ]),
  useTwoBottlesInHybrid: z.boolean(),
  eliminationEveryNRounds: z.number().int().min(1).max(20),
  safety: safetySettingsSchema,
  adultIntensity: z.enum(["flirty", "spicy", "very-spicy", "custom"]),
  audio: audioSettingsSchema,
});

export const roundResultSchema = z.object({
  roundNumber: z.number().int(),
  roundType: z.enum([
    "solo",
    "pair",
    "versus",
    "team",
    "everyone",
    "vote",
    "wildcard",
  ]),
  playerIds: z.array(z.string()),
  challengeId: z.string(),
  challengeText: z.string(),
  outcome: z.enum(["completed", "skipped", "rerolled", "eliminated"]),
  pointsAwarded: z.record(z.string(), z.number()),
  timestamp: z.number(),
});

export const savedSessionSchema = z.object({
  sessionId: z.string(),
  audience: audienceSchema,
  mode: z.enum(["reels", "bottle", "hybrid", "group"]),
  format: z.enum(["quick", "full", "endless", "elimination", "custom"]),
  players: z.array(playerSchema),
  currentRound: z.number().int(),
  totalRounds: z.number().int().nullable(),
  activePlayerId: z.string().nullable(),
  selectedPlayerIds: z.array(z.string()),
  history: z.array(roundResultSchema),
  settings: gameSettingsSchema,
  status: z.enum(["setup", "ready", "spinning", "result", "paused", "complete"]),
  pairingHistory: z.array(z.string()),
  recentChallengeIds: z.array(z.string()),
  scores: z.record(z.string(), z.number()),
  eliminatedPlayerIds: z.array(z.string()),
  startedAt: z.number().nullable(),
  version: z.number(),
});

export type ValidationIssue = { path: string; message: string };

export function issuesFrom(error: z.ZodError): ValidationIssue[] {
  return error.issues.map((i) => ({
    path: i.path.join("."),
    message: i.message,
  }));
}
