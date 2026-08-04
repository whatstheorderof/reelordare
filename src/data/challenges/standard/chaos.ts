import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium, hard } from "../helpers";

const c = packBuilder("chaos");

export const chaosPack: ChallengePack = {
  id: "chaos",
  title: "Chaos",
  description:
    "Fast reactions, loud impressions and movement. Best played standing up.",
  audience: "standard",
  icon: "🌀",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("dare", "{p1}, freeze mid-pose and stay there until your next turn.", {
      intensity: medium,
    }),
    c("dare", "{p1}, do ten star jumps while spelling your full name out loud.", {
      intensity: medium,
    }),
    c("dare", "{p1}, walk across the room as if the floor is lava.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, invent a secret handshake and teach it to the group.", {
      intensity: medium,
      durationSeconds: 60,
    }),
    c("dare", "{p1}, speak only in questions until your next turn.", {
      intensity: hard,
    }),
    c("dare", "{p1}, become the group's sound-effects department for two rounds.", {
      intensity: medium,
    }),
    c("dare", "{p1}, do a dramatic slow-motion celebration right now.", {
      durationSeconds: 20,
    }),

    c("performance", "{p1}, dance with no music for twenty seconds.", {
      intensity: hard,
      durationSeconds: 20,
    }),
    c("performance", "{p1}, deliver a passionate speech about a household object.", {
      intensity: medium,
      durationSeconds: 45,
    }),
    c("performance", "{p1}, act out a film scene badly. Group guesses the film.", {
      intensity: medium,
      durationSeconds: 45,
    }),
    c("performance", "{p1}, do a commercial for the least exciting thing you can see.", {
      intensity: medium,
      durationSeconds: 45,
    }),

    c("reaction", "{p1} and {p2}, rock paper scissors. Best of five. Loser does the next dare.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("reaction", "{p1} and {p2}, dance battle. Group decides the winner.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      durationSeconds: 30,
    }),
    c("reaction", "{p1} and {p2}, take turns naming animals. First to hesitate loses.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
    }),
    c("reaction", "{p1} and {p2}, mirror each other's movements. First to break loses.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 30,
    }),
    c(
      "reaction",
      "{p1} and {p2}, argue for thirty seconds about whether cereal is a soup.",
      { participantType: pair, minimumPlayers: 2, intensity: medium, durationSeconds: 30 },
    ),

    c("performance", "{p1} and {p2}, sing the same song starting at different points.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: hard,
      durationSeconds: 30,
    }),

    c("reaction", "Everyone: last person to touch something wooden does a dare.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("reaction", "Everyone: last person to sit down loses this round.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("reaction", "Everyone freeze. First person to move loses.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
      durationSeconds: 30,
    }),
    c("reaction", "Everyone shout a random number at once. Anyone who matches wins.", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("performance", "Everyone does their best evil laugh. Best one wins the round.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),

    c("team", "Teams take turns naming things found in a kitchen. First team stuck loses.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
    }),
    c("team", "Each team makes a human sculpture of a chosen word in thirty seconds.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: hard,
      durationSeconds: 30,
    }),
    c("team", "Each team performs a ten-second advert. Other team judges.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 30,
    }),

    c("vote", "Everyone vote: who has the loudest laugh?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who would cause the most chaos with a megaphone?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
  ],
};
