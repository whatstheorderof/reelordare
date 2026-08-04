import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium } from "../helpers";

const c = packBuilder("couples-light");

/**
 * Warm and affectionate, never explicit. Anything involving contact is tagged
 * so per-player comfort settings can filter it out.
 */
export const couplesLightPack: ChallengePack = {
  id: "couples-light",
  title: "Couples Light",
  description:
    "Compliments, shared memories and relationship questions. Affectionate, never explicit.",
  audience: "standard",
  icon: "💛",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("couples", "{p1}, tell {p2} one thing you admire about them.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("couples", "{p1}, describe the moment you knew you liked {p2}.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      tags: ["personal"],
    }),
    c("couples", "{p1} and {p2}, name your favourite shared memory at the same time.", {
      participantType: pair,
      minimumPlayers: 2,
      tags: ["personal"],
    }),
    c("couples", "{p1}, what is a small thing {p2} does that you appreciate?", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("couples", "{p1}, describe {p2} using three words. They can veto one.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("couples", "{p1} and {p2}, plan a perfect day together in sixty seconds.", {
      participantType: pair,
      minimumPlayers: 2,
      durationSeconds: 60,
    }),
    c("couples", "{p1}, guess {p2}'s favourite thing about this evening.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("couples", "{p1} and {p2}, give each other a genuine compliment at the same time.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("couples", "{p1}, tell {p2} about a time they made your day better.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      tags: ["personal"],
    }),
    c("couples", "{p1} and {p2}, share a high five and say what you are grateful for.", {
      participantType: pair,
      minimumPlayers: 2,
      requiresPhysicalContact: true,
      tags: ["contact"],
    }),

    c("truth", "{p1}, what is your love language, and do you think people guess it right?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("truth", "{p1}, what is the most thoughtful gift you have ever received?", {
      tags: ["personal"],
    }),
    c("truth", "{p1}, what small gesture means the most to you?", {
      tags: ["personal"],
    }),
    c("truth", "{p1}, what is your idea of a perfect quiet evening?"),
    c("truth", "{p1}, what is something you have changed your mind about recently?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("truth", "{p1}, what do you find most attractive that has nothing to do with looks?", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),

    c("icebreaker", "{p1}, describe your ideal weekend in one sentence."),
    c("icebreaker", "{p1}, what is a tiny habit you would like to start?"),
    c("icebreaker", "{p1}, what is the last thing that made you laugh out loud?"),

    c("dare", "{p1}, send a genuine compliment to someone not in this room.", {
      intensity: medium,
    }),
    c("dare", "{p1}, describe {p2} as if you were writing a film trailer.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 45,
    }),

    c("reaction", "{p1} and {p2}, both point at who is more likely to be late. Explain.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("reaction", "{p1} and {p2}, guess each other's answer to: sweet or savoury?", {
      participantType: pair,
      minimumPlayers: 2,
    }),

    c("vote", "Everyone vote: who is the most romantic person here?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who gives the best gifts?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who would plan the better surprise?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
  ],
};
