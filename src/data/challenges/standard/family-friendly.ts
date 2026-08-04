import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium } from "../helpers";

const c = packBuilder("family-friendly");

/**
 * Deliberately conservative: no romantic prompts, no drinking prompts, no
 * probing personal questions. Safe for mixed-age gatherings.
 */
export const familyFriendlyPack: ChallengePack = {
  id: "family-friendly",
  title: "Family Friendly",
  description:
    "No romance, no drinking, no awkward personal questions. Safe for mixed-age rooms.",
  audience: "standard",
  icon: "🧩",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("truth", "{p1}, what is the best thing you have ever built or made?"),
    c("truth", "{p1}, if you could have any animal as a pet, what would it be?"),
    c("truth", "{p1}, what is your favourite way to spend a rainy day?"),
    c("truth", "{p1}, what is the funniest thing that happened to you this year?"),
    c("truth", "{p1}, what would you do first if you woke up ten metres tall?"),
    c("truth", "{p1}, what is a food you refused as a kid but like now?"),
    c("truth", "{p1}, what is the best advice you have ever been given?"),
    c("truth", "{p1}, which fictional world would you most like to visit?"),

    c("icebreaker", "{p1}, name a place you would like to visit and why."),
    c("icebreaker", "{p1}, what is one thing you are looking forward to?"),
    c("icebreaker", "{p1}, describe your dream house in three details."),
    c("icebreaker", "{p1}, what would you name a boat?"),

    c("dare", "{p1}, do your best animal impression. The group guesses.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, invent a dance move and name it.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, talk like a robot until your next turn."),
    c("dare", "{p1}, balance on one foot while telling a short joke.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, hum a theme tune. First person to name it wins.", {
      durationSeconds: 30,
    }),

    c("performance", "{p1}, tell a two-sentence story that ends with a twist.", {
      intensity: medium,
      durationSeconds: 45,
    }),
    c("performance", "{p1}, present the weather forecast for an imaginary planet.", {
      intensity: medium,
      durationSeconds: 45,
    }),

    c("trivia", "{p1}, name five things that are yellow. Fifteen seconds.", {
      durationSeconds: 15,
    }),
    c("trivia", "{p1}, name three things that float and three that sink.", {
      durationSeconds: 20,
    }),
    c("trivia", "{p1}, count to twenty in another language, or make one up convincingly.", {
      intensity: medium,
      durationSeconds: 30,
    }),

    c("reaction", "{p1} and {p2}, whoever names more board games in twenty seconds wins.", {
      participantType: pair,
      minimumPlayers: 2,
      durationSeconds: 20,
    }),
    c("reaction", "{p1} and {p2}, take turns naming colours. First stuck loses.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("reaction", "{p1} and {p2}, make the silliest face. The group picks a winner.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
    }),

    c("team", "Each team invents a new sport and explains the rules in sixty seconds.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),
    c("team", "Each team names as many animals as they can in forty-five seconds.", {
      participantType: "team",
      minimumPlayers: 4,
      durationSeconds: 45,
    }),

    c("vote", "Everyone vote: who tells the best jokes?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who would survive a week in the wilderness?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who has the best taste in music?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
  ],
};
