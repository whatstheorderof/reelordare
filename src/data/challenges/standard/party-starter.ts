import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, easy, medium } from "../helpers";

const c = packBuilder("party-starter");

export const partyStarterPack: ChallengePack = {
  id: "party-starter",
  title: "Party Starter",
  description:
    "Light truths, silly dares and icebreakers. The safest way to open a night.",
  audience: "standard",
  icon: "🎉",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("truth", "{p1}, what is the most useless skill you are secretly proud of?"),
    c("truth", "{p1}, what is the last thing you searched for on your phone?"),
    c("truth", "{p1}, what song do you play when nobody else is listening?"),
    c("truth", "{p1}, what is the worst haircut you have ever had?", {
      intensity: medium,
    }),
    c("truth", "{p1}, what is a film everyone loves that you find boring?"),
    c("truth", "{p1}, what is the strangest thing in your bag or pockets right now?"),
    c("truth", "{p1}, what compliment do you never get but wish you did?", {
      tags: ["personal"],
    }),

    c("dare", "{p1}, speak in a made-up language until your next turn.", {
      intensity: medium,
      durationSeconds: 60,
    }),
    c("dare", "{p1}, do your best impression of someone in this room.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, hold a plank until the group counts to twenty."),
    c("dare", "{p1}, read the last message you sent out loud in a news-anchor voice.", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("dare", "{p1}, balance something on your head for the next two rounds."),
    c("dare", "{p1}, narrate everything you do out loud for one minute.", {
      durationSeconds: 60,
    }),
    c("dare", "{p1}, invent a slogan for the last thing you ate.", {
      durationSeconds: 30,
    }),

    c("icebreaker", "{p1}, describe your week using only three words."),
    c("icebreaker", "{p1}, what is one small thing that made you happy this week?"),
    c("icebreaker", "{p1}, if you had to eat one meal on repeat for a year, what is it?"),
    c("icebreaker", "{p1}, what is your completely unserious superpower?"),

    c(
      "performance",
      "{p1}, perform the chorus of any song with the lyrics replaced by 'la'.",
      { intensity: medium, durationSeconds: 30 },
    ),
    c("performance", "{p1}, act out your morning routine in fast forward.", {
      intensity: medium,
      durationSeconds: 30,
    }),

    c(
      "reaction",
      "{p1} and {p2}: whoever names five breakfast foods first wins.",
      { participantType: pair, minimumPlayers: 2, durationSeconds: 20 },
    ),
    c("reaction", "{p1} and {p2}: staring contest. First to blink or laugh loses.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 30,
    }),
    c(
      "reaction",
      "{p1} and {p2}: alternate naming cities. First one stuck for five seconds loses.",
      { participantType: pair, minimumPlayers: 2, intensity: medium },
    ),

    c("vote", "Everyone vote: who here would survive the longest on a desert island?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who is most likely to become mildly internet famous?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who gives the best advice at 2am?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),

    c("team", "Each team has sixty seconds to build the tallest tower from what is in the room.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),
    c("team", "Each team invents a chant for the other team. Best one wins.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),

    c("trivia", "Everyone writes down the capital of Australia. Wrong answers do a dare.", {
      participantType: everyone,
      minimumPlayers: 2,
      intensity: easy,
    }),
    c(
      "performance",
      "Everyone hums the same song at once. Last person still humming wins.",
      { participantType: everyone, minimumPlayers: 3, durationSeconds: 30 },
    ),
  ],
};
