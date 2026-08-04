import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, extreme } from "../helpers";

const c = packBuilder("ad-very-spicy", "adult");

/**
 * After Dark — Very Spicy. The boldest starter content, still suggestive
 * rather than explicit. Everything here can be skipped freely, and every
 * contact prompt is double-gated by host settings and player preferences.
 */
export const afterDarkVerySpicyPack: ChallengePack = {
  id: "ad-very-spicy",
  title: "Very Spicy",
  description:
    "The boldest starter prompts. Suggestive, consent-first, and always skippable.",
  audience: "adult",
  icon: "🔥",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("after-dark", "{p1}, what is the most daring thing on your personal wish list?", {
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is a secret talent you have never told anyone about?", {
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the wildest place you have ever fallen asleep?", {
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is your most controversial dating opinion?", {
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is something you would do again in a heartbeat?", {
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the most convincing lie you have ever told?", {
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is a fantasy holiday scenario you think about?", {
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is the closest you have ever come to being caught out?", {
      intensity: extreme,
      tags: ["personal"],
    }),

    c("after-dark", "{p1}, tell {p2} the most attractive thing about them. Be specific.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1} and {p2}, sit back to back and answer a question honestly at once.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      requiresPhysicalContact: true,
      tags: ["contact", "personal"],
    }),
    c("after-dark", "{p1}, describe {p2} as a scene from a film. Set the mood.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
      durationSeconds: 45,
    }),
    c("after-dark", "{p1} and {p2}, slow dance to whatever is playing for thirty seconds.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      requiresPhysicalContact: true,
      requiresRomanticInteraction: true,
      tags: ["contact", "romantic"],
      durationSeconds: 30,
    }),
    c("after-dark", "{p1}, tell {p2} one thing you have always wanted to say to them.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1} and {p2}, confess the boldest thought you have had tonight.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, give {p2} a genuine, unfiltered first impression.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: extreme,
      tags: ["personal"],
    }),

    c("after-dark", "Everyone vote: who has the boldest energy tonight?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: extreme,
    }),
    c("after-dark", "Everyone vote: who would be the first to say what everyone is thinking?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: extreme,
    }),
    c("after-dark", "Everyone shares one thing they would do if there were no consequences.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: extreme,
      tags: ["personal"],
    }),
    c("after-dark", "Everyone vote: who keeps the best secrets?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: extreme,
    }),
    c("after-dark", "Everyone names the most romantic film they secretly love.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: extreme,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
  ],
};
