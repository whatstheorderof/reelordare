import type { ChallengePack } from "@/types/challenge";
import { packBuilder, pair, everyone, medium, hard } from "../helpers";

const c = packBuilder("game-night");

export const gameNightPack: ChallengePack = {
  id: "game-night",
  title: "Game Night",
  description:
    "Trivia, charades, quick competitions and team activities for a proper contest.",
  audience: "standard",
  icon: "🎯",
  minimumPlayers: 2,
  maximumPlayers: 8,
  challenges: [
    c("trivia", "{p1}, name five countries in Europe in fifteen seconds.", {
      durationSeconds: 15,
    }),
    c("trivia", "{p1}, name three planets in order from the sun.", {}),
    c("trivia", "{p1}, name four primary or secondary colours in five seconds.", {
      durationSeconds: 5,
    }),
    c("trivia", "{p1}, name five things you would find in a hospital. Ten seconds.", {
      durationSeconds: 10,
    }),
    c("trivia", "{p1}, count backwards from fifty in sevens.", {
      intensity: hard,
      durationSeconds: 30,
    }),
    c("trivia", "{p1}, name a word that starts and ends with the same letter. Ten seconds.", {
      durationSeconds: 10,
    }),
    c("trivia", "{p1}, list five items you would pack for a week away. No repeats.", {
      durationSeconds: 20,
    }),

    c("performance", "{p1}, act out a film title. The group has thirty seconds to guess.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("performance", "{p1}, mime a job. First person to guess it wins the round.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("performance", "{p1}, draw something in the air. The group guesses.", {
      intensity: medium,
      durationSeconds: 30,
    }),
    c("performance", "{p1}, describe a famous person without naming them or their job.", {
      intensity: medium,
      durationSeconds: 45,
    }),

    c("reaction", "{p1} and {p2}, thumb war. Best of three.", {
      participantType: pair,
      minimumPlayers: 2,
      requiresPhysicalContact: true,
      tags: ["contact"],
    }),
    c("reaction", "{p1} and {p2}, alternate naming board games. First stuck loses.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
    }),
    c("reaction", "{p1} and {p2}, whoever names more pizza toppings in twenty seconds wins.", {
      participantType: pair,
      minimumPlayers: 2,
      durationSeconds: 20,
    }),
    c("reaction", "{p1} and {p2}, guess the number the other is thinking of. Two guesses.", {
      participantType: pair,
      minimumPlayers: 2,
    }),
    c("trivia", "{p1} and {p2}, spell a word backwards on command. Fastest correct wins.", {
      participantType: pair,
      minimumPlayers: 2,
      intensity: medium,
      durationSeconds: 20,
    }),

    c("team", "Charades relay: each team acts out three words in ninety seconds.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 90,
    }),
    c("team", "Each team names as many films from one decade as possible. Sixty seconds.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),
    c("team", "Each team creates a quiz question for the other team. Wrong answer loses.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 60,
    }),
    c("team", "Teams take turns humming songs. Other team guesses. Most correct wins.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
      durationSeconds: 90,
    }),
    c("team", "Word chain: each team member says a word starting with the last letter.", {
      participantType: "team",
      minimumPlayers: 4,
      intensity: medium,
    }),

    c("trivia", "Everyone writes a number between one and one hundred. Closest to the group average wins.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: medium,
    }),
    c("trivia", "Everyone names a fruit at the same time. Anyone who matches is out.", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("reaction", "Everyone counts to twenty out loud without two people speaking at once.", {
      participantType: everyone,
      minimumPlayers: 3,
      intensity: hard,
      durationSeconds: 60,
    }),
    c("vote", "Everyone vote: who is the most competitive person here?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
    c("vote", "Everyone vote: who would win a general knowledge quiz?", {
      participantType: everyone,
      minimumPlayers: 3,
    }),
  ],
};
