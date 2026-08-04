"use client";

import { useRouter } from "next/navigation";
import type { GameMode } from "@/types/game";
import { MODE_LABELS } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { Scoreboard } from "./Scoreboard";
import { PlayerToken } from "@/components/players/PlayerToken";
import { useGameStore } from "@/store/game-store";
import { leaderboard } from "@/lib/game/scoring";

export function GameComplete({ mode }: { mode: GameMode }) {
  const router = useRouter();
  const players = useGameStore((s) => s.players);
  const history = useGameStore((s) => s.history);
  const scores = useGameStore((s) => s.scores);
  const eliminated = useGameStore((s) => s.eliminatedPlayerIds);
  const settings = useGameStore((s) => s.settings);
  const format = useGameStore((s) => s.format);
  const startGame = useGameStore((s) => s.startGame);
  const audience = useGameStore((s) => s.audience);
  const totalRounds = useGameStore((s) => s.totalRounds);

  const completed = history.filter((h) => h.outcome === "completed").length;
  const skipped = history.filter((h) => h.outcome === "skipped").length;

  const survivors = players.filter(
    (p) => p.isActive && !eliminated.includes(p.id),
  );
  const eliminationWinner =
    format === "elimination" && survivors.length === 1 ? survivors[0] : null;

  const top = settings.scoringEnabled
    ? leaderboard(scores, players.map((p) => p.id))[0]
    : null;
  const topPlayer = top ? players.find((p) => p.id === top.playerId) : null;

  const playAgain = () => {
    startGame({ mode, format, audience, totalRounds, settings });
    router.push(`/game/${mode}`);
  };

  return (
    <div className="ror-safe mx-auto flex min-h-dvh max-w-2xl flex-col items-center justify-center gap-5 py-12">
      <span className="rounded-pill border border-trim/40 px-4 py-1.5 text-[0.6rem] uppercase tracking-[0.28em] text-trim">
        {MODE_LABELS[mode]} complete
      </span>

      <h1 className="ror-display text-center text-5xl leading-none text-ink sm:text-7xl">
        That&apos;s a wrap
      </h1>

      {eliminationWinner ? (
        <div className="flex flex-col items-center gap-2">
          <PlayerToken player={eliminationWinner} size="xl" highlighted />
          <p className="ror-display text-2xl text-trim">
            {eliminationWinner.name} wins
          </p>
        </div>
      ) : topPlayer ? (
        <div className="flex flex-col items-center gap-2">
          <PlayerToken player={topPlayer} size="xl" highlighted />
          <p className="ror-display text-2xl text-trim">
            {topPlayer.name} tops the board
          </p>
        </div>
      ) : null}

      <div className="grid w-full grid-cols-3 gap-3">
        <Stat label="Rounds" value={history.length} />
        <Stat label="Completed" value={completed} />
        <Stat label="Skipped" value={skipped} />
      </div>

      {settings.scoringEnabled ? (
        <Scoreboard
          className="w-full"
          players={players}
          scores={scores}
          eliminatedIds={eliminated}
        />
      ) : null}

      {history.length > 0 ? (
        <details className="w-full rounded-card border border-white/8 bg-white/[0.02] p-4">
          <summary className="ror-display cursor-pointer text-sm text-trim">
            Round history
          </summary>
          <ol className="mt-3 space-y-2 text-xs text-ink-dim">
            {history.map((h) => (
              <li key={h.roundNumber} className="flex gap-2">
                <span className="w-6 shrink-0 tabular-nums text-ink-faint">
                  {h.roundNumber}
                </span>
                <span className="min-w-0 flex-1">
                  {h.playerIds
                    .map((id) => players.find((p) => p.id === id)?.name)
                    .filter(Boolean)
                    .join(" + ") || "Everyone"}
                  {" — "}
                  {h.challengeText.replace(/\{p[12]\}/g, "").trim()}
                </span>
                <span className="shrink-0 uppercase tracking-widest text-ink-faint">
                  {h.outcome}
                </span>
              </li>
            ))}
          </ol>
        </details>
      ) : null}

      <div className="grid w-full grid-cols-2 gap-3">
        <Button variant="primary" size="lg" fullWidth onClick={playAgain}>
          Play again
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={() => router.push("/")}
        >
          Home
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-3 text-center">
      <p className="ror-display text-2xl tabular-nums text-ink">{value}</p>
      <p className="text-[0.6rem] uppercase tracking-[0.18em] text-ink-faint">
        {label}
      </p>
    </div>
  );
}
