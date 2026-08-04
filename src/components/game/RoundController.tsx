"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import type { GameMode, RoundOutcome } from "@/types/game";
import { MODE_LABELS } from "@/types/game";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PlayerStrip } from "@/components/players/PlayerToken";
import { ResultScreen } from "./ResultScreen";
import { PauseMenu } from "./PauseMenu";
import { Scoreboard } from "./Scoreboard";
import { GameComplete } from "./GameComplete";
import { ConfettiLayer } from "./ConfettiLayer";
import { MIN_PLAYERS, useGameStore } from "@/store/game-store";
import { useAudio } from "@/hooks/useAudio";
import { cn } from "@/lib/cn";

export type RoundRenderProps = {
  spinning: boolean;
  disabled: boolean;
  spin: () => void;
  settle: () => void;
};

/**
 * Shared shell for every game mode. Owns the round lifecycle, keyboard
 * shortcuts, the result overlay, pause and completion — modes only supply
 * their own centrepiece (slot machine, bottle board, or both).
 */
export function RoundController({
  mode,
  children,
  onSpinRequest,
}: {
  mode: GameMode;
  children: (props: RoundRenderProps) => React.ReactNode;
  /** Lets a mode intercept the spin (hybrid runs the bottle first). */
  onSpinRequest?: (defaultSpin: () => void) => void;
}) {
  const router = useRouter();
  const { play } = useAudio();

  const status = useGameStore((s) => s.status);
  const players = useGameStore((s) => s.players);
  const currentResult = useGameStore((s) => s.currentResult);
  const currentRound = useGameStore((s) => s.currentRound);
  const totalRounds = useGameStore((s) => s.totalRounds);
  const scores = useGameStore((s) => s.scores);
  const eliminated = useGameStore((s) => s.eliminatedPlayerIds);
  const settings = useGameStore((s) => s.settings);
  const error = useGameStore((s) => s.error);
  const format = useGameStore((s) => s.format);

  const spinAction = useGameStore((s) => s.spin);
  const revealResult = useGameStore((s) => s.revealResult);
  const resolveRound = useGameStore((s) => s.resolveRound);
  const rerollAction = useGameStore((s) => s.reroll);
  const pause = useGameStore((s) => s.pause);
  const resume = useGameStore((s) => s.resume);
  const clearError = useGameStore((s) => s.clearError);

  const [showScores, setShowScores] = useState(false);
  const [confetti, setConfetti] = useState(0);

  const activeCount = players.filter(
    (p) => p.isActive && !eliminated.includes(p.id),
  ).length;

  // While idle, show the round that is about to be played; during a spin or a
  // result, show the round on screen.
  const displayRound =
    status === "ready"
      ? Math.min(currentRound + 1, totalRounds ?? currentRound + 1)
      : Math.max(1, currentRound);
  const notEnoughPlayers = activeCount < MIN_PLAYERS;

  const spinning = status === "spinning";
  const showResult = status === "result" && Boolean(currentResult);
  const paused = status === "paused";

  const doSpin = useCallback(() => {
    if (status !== "ready") return;
    spinAction();
  }, [status, spinAction]);

  const requestSpin = useCallback(() => {
    if (onSpinRequest) onSpinRequest(doSpin);
    else doSpin();
  }, [onSpinRequest, doSpin]);

  const settle = useCallback(() => {
    revealResult();
    play("result-reveal");
    const result = useGameStore.getState().currentResult;
    // Rare results earn confetti: wildcards and top-intensity challenges.
    if (result?.wildcard || result?.challenge.intensity === 4) {
      setConfetti((c) => c + 1);
      play("confetti");
    }
  }, [revealResult, play]);

  const handleResolve = (outcome: RoundOutcome, winnerIds?: string[]) => {
    resolveRound(outcome, winnerIds);
  };

  const handleReroll = () => {
    rerollAction();
    window.setTimeout(() => requestSpin(), 60);
  };

  // Keyboard: space spins, escape pauses, enter completes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        if (status === "ready") requestSpin();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        if (paused) resume();
        else if (status !== "complete") pause();
        return;
      }
      if (e.key === "Enter" && showResult) {
        e.preventDefault();
        handleResolve("completed");
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, paused, showResult, requestSpin]);

  if (status === "setup") {
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="ror-panel max-w-sm rounded-card p-6">
          <h2 className="ror-display text-xl text-trim">No game in progress</h2>
          <p className="mt-2 text-sm text-ink-dim">
            Set up your players and rules first, then come back here.
          </p>
          <Button
            variant="primary"
            className="mt-5"
            fullWidth
            onClick={() => router.push(`/setup?mode=${mode}`)}
          >
            Go to setup
          </Button>
        </div>
      </div>
    );
  }

  if (status === "complete") {
    return <GameComplete mode={mode} />;
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <ConfettiLayer trigger={confetti} />

      <header className="ror-safe sticky top-0 z-30 border-b border-trim/15 bg-base/85 py-2.5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="ror-display truncate text-sm tracking-[0.16em] text-trim">
              {MODE_LABELS[mode]}
            </p>
            <p className="truncate text-[0.68rem] text-ink-faint">
              Round {displayRound}
              {totalRounds ? ` of ${totalRounds}` : ""} ·{" "}
              {format === "endless" ? "Endless" : format} · {activeCount} playing
            </p>
          </div>

          {settings.scoringEnabled ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowScores((s) => !s)}
              aria-expanded={showScores}
            >
              Scores
            </Button>
          ) : null}

          <Button size="sm" variant="ghost" onClick={pause} data-testid="header-pause">
            Pause
          </Button>
        </div>

        {totalRounds ? (
          <div
            aria-hidden
            className="mx-auto mt-2 h-1 max-w-5xl overflow-hidden rounded-pill bg-white/8"
          >
            <div
              className="h-full rounded-pill bg-trim transition-[width] duration-500"
              style={{
                width: `${Math.min(100, (currentRound / totalRounds) * 100)}%`,
              }}
            />
          </div>
        ) : null}
      </header>

      <div className="ror-safe mx-auto w-full max-w-5xl py-3">
        <PlayerStrip
          players={players}
          highlightIds={currentResult?.selectedPlayerIds ?? []}
          eliminatedIds={eliminated}
        />
      </div>

      {error ? (
        <div className="ror-safe mx-auto w-full max-w-5xl pb-3">
          <ErrorNotice
            message={error.message}
            hint={error.hint}
            onDismiss={clearError}
          />
        </div>
      ) : null}

      {notEnoughPlayers ? (
        <div className="ror-safe mx-auto w-full max-w-5xl pb-3">
          <ErrorNotice
            message={`Only ${activeCount} player${activeCount === 1 ? "" : "s"} left in play.`}
            hint={`Bring someone back in from the pause menu, or end the game. You need at least ${MIN_PLAYERS}.`}
          />
        </div>
      ) : null}

      {showScores ? (
        <div className="ror-safe mx-auto w-full max-w-5xl pb-3">
          <Scoreboard
            players={players}
            scores={scores}
            eliminatedIds={eliminated}
          />
        </div>
      ) : null}

      <div
        className={cn(
          "ror-safe mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 pb-10",
          showResult && "pointer-events-none opacity-30 blur-[2px]",
        )}
      >
        {children({
          spinning,
          disabled: notEnoughPlayers || status !== "ready",
          spin: requestSpin,
          settle,
        })}
      </div>

      <AnimatePresence>
        {showResult && currentResult ? (
          <div className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
            <ResultScreen
              result={currentResult}
              players={players}
              paused={paused}
              scoringEnabled={settings.scoringEnabled}
              onResolve={handleResolve}
              onReroll={handleReroll}
              onPause={pause}
            />
          </div>
        ) : null}
      </AnimatePresence>

      {paused ? <PauseMenu onResume={resume} /> : null}
    </div>
  );
}
