import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, hard } from "../helpers";

const c = packBuilder("ad-spicy", "adult");

/**
 * After Dark — Spicy. Suggestive and bold, still non-graphic. Contact prompts
 * are tagged and gated behind both the host toggle and each player's own
 * comfort settings.
 */
export const afterDarkSpicyPack: ChallengePack = {
  id: "ad-spicy",
  title: "Spicy",
  description: "Bolder confessions and suggestive dares. Suggestive rather than graphic.",
  audience: "adult",
  icon: "🌶️",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("after-dark", "{p1}, what is the most spontaneous thing you have ever done on a date?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is a rumour about you that turned out to be true?", {
      intensity: hard,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the boldest thing you have done to get someone's attention?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is something you find attractive that surprises people?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is the most memorable date you have ever been on?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is a text you are glad you never sent?", {
      intensity: hard,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the biggest risk you have taken for someone you liked?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what would surprise people most about your ideal night in?", {
      intensity: hard,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is a compliment that always works on you?", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, describe the last time you were genuinely swept off your feet.", {
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),

    c("after-dark", "{p1}, whisper something flirty to {p2}. Nobody else gets to hear it.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1} and {p2}, say the first thing you noticed about each other.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, rate {p2}'s flirting out of ten and explain the score.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1} and {p2}, hold hands and hold eye contact for twenty seconds.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresPhysicalContact: true,
      requiresRomanticInteraction: true,
      tags: ["contact", "romantic"],
      durationSeconds: 20,
    }),
    c("after-dark", "{p1}, give {p2} a shoulder rub for twenty seconds.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresPhysicalContact: true,
      tags: ["contact"],
      durationSeconds: 20,
    }),
    c("after-dark", "{p1} and {p2}, describe your ideal evening together in one sentence each.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, tell {p2} something you would never say sober.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      tags: ["personal"],
    }),
    c("after-dark", "{p1} and {p2}, swap one secret. Neither leaves this room.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      tags: ["personal"],
    }),

    c("after-dark", "Everyone vote: who is most likely to have a wild story nobody knows?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: hard,
    }),
    c("after-dark", "Everyone vote: who has the best poker face?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: hard,
    }),
    c("after-dark", "Everyone vote: who would win a staring contest with their crush?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "Everyone shares the most romantic thing they have ever been told.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: hard,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
  ],
};
