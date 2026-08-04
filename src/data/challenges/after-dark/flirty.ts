import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium } from "../helpers";

const c = packBuilder("ad-flirty", "adult");

/**
 * After Dark — Flirty. Adults only, but deliberately light: compliments,
 * confessions and playful teasing. Nothing coercive, nothing graphic.
 */
export const afterDarkFlirtyPack: ChallengePack = {
  id: "ad-flirty",
  title: "Flirty",
  description: "Playful teasing, compliments and light confessions. Gentle end of After Dark.",
  audience: "adult",
  icon: "😏",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("after-dark", "{p1}, what is the smoothest thing anyone has ever said to you?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the worst chat-up line you have ever used?", {
      intensity: medium,
    }),
    c("after-dark", "{p1}, describe your type in three words.", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, what is an instant green flag for you?", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, what is an instant deal breaker?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what song would be on your flirting playlist?", {
      intensity: medium,
    }),
    c("after-dark", "{p1}, how do you know when someone is flirting with you?", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, what is the boldest message you have ever sent?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("after-dark", "{p1}, what is the most romantic thing you have done for someone?", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic", "personal"],
    }),
    c("after-dark", "{p1}, describe your ideal first date in one sentence.", {
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),

    c("after-dark", "{p1}, give {p2} a compliment you would only give after midnight.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1}, try your best chat-up line on {p2}. They rate it out of ten.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
      durationSeconds: 30,
    }),
    c("after-dark", "{p1} and {p2}, hold eye contact for fifteen seconds without laughing.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 15,
    }),
    c("after-dark", "{p1}, guess {p2}'s most-used emoji when they are flirting.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
    }),
    c("after-dark", "{p1} and {p2}, describe each other as a cocktail.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
    }),
    c("after-dark", "{p1}, tell {p2} one thing that would instantly win you over.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
    c("after-dark", "{p1} and {p2}, swap phones and read out the last emoji you each sent.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      tags: ["personal"],
    }),

    c("after-dark", "Everyone vote: who is the biggest flirt in this room?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("after-dark", "Everyone vote: who has the best flirting technique?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("after-dark", "Everyone vote: who is most likely to fall in love on holiday?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("after-dark", "Everyone vote: who gives the worst dating advice?", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("after-dark", "Everyone shares one green flag they look for. No repeats.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
      requiresRomanticInteraction: true,
      tags: ["romantic"],
    }),
  ],
};
