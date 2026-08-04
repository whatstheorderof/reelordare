import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium } from "../helpers";

const c = packBuilder("best-friends");

export const bestFriendsPack: ChallengePack = {
  id: "best-friends",
  title: "Best Friends",
  description:
    "Memories, compliments and friendship questions for people who already know each other.",
  audience: "standard",
  icon: "🫂",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("truth", "{p1}, what is your favourite memory with someone in this room?", {
      tags: ["personal"],
    }),
    c("truth", "{p1}, when did someone here surprise you in a good way?", {
      tags: ["personal"],
    }),
    c("truth", "{p1}, what is something you have never thanked this group for?", {
      tags: ["personal"],
      intensity: medium,
    }),
    c("truth", "{p1}, what was your first impression of the person on your left?", {
      intensity: medium,
    }),
    c("truth", "{p1}, what is a habit of yours your friends definitely notice?"),
    c("truth", "{p1}, what would your friends say you are unreasonably good at?"),
    c("truth", "{p1}, what is the most out-of-character thing you have ever done?", {
      intensity: medium,
      tags: ["personal"],
    }),
    c("truth", "{p1}, which group chat message do you regret sending most?", {
      intensity: medium,
      tags: ["personal"],
    }),

    c("icebreaker", "{p1}, give a genuine compliment to the person who spun before you."),
    c("icebreaker", "{p1}, name one thing you have learned from someone in this room."),
    c("icebreaker", "{p1}, describe the group as a band. Who plays what?"),
    c("icebreaker", "{p1}, what is a tradition this group should start?"),

    c("dare", "{p1}, text a friend who is not here and tell them one nice thing.", {
      intensity: medium,
    }),
    c("dare", "{p1}, do an impression of the group's most predictable habit.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("dare", "{p1}, describe every person here using one emoji each.", {
      durationSeconds: 60,
    }),

    c("performance", "{p1} and {p2}, re-enact how you first met.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 60,
    }),
    c(
      "performance",
      "{p1} and {p2}, swap voices and personalities for the next two rounds.",
      { participantType: pair, minimumPlayers: 2, intensity: medium },
    ),

    c("reaction", "{p1} and {p2}, name three things you both secretly hate. Twenty seconds.", {
      participantType: pair,
      minimumPlayers: 2,
      durationSeconds: 20,
    }),
    c(
      "reaction",
      "{p1} and {p2}, on the count of three both point at who would win in an argument.",
      { participantType: pair, minimumPlayers: 2 },
    ),
    c(
      "trivia",
      "{p1} and {p2}, guess each other's go-to coffee or drink order. Two guesses each.",
      { participantType: pair, minimumPlayers: 2, intensity: medium },
    ),

    c("vote", "Everyone vote: who is the group's unofficial planner?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who would you call first in an emergency?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who tells the best stories?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who is most likely to move abroad on a whim?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),

    c("team", "Each team has one minute to name every shared memory they can. Most wins.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),
    c("team", "Each team invents a group motto. The other team scores it out of ten.", {
      participantType: "team",
      minimumPlayers: 4,
      durationSeconds: 60,
    }),

    c("icebreaker", "Everyone says one word that describes this group. No repeats.", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c(
      "reaction",
      "Everyone points at who they think will laugh first this round. Then try not to laugh.",
      { participantType: everyone, minimumPlayers: 3, intensity: medium },
    ),
  ],
};
