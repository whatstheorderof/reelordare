"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { RoundOutcome, SpinResult } from "@/types/game";
import { ROUND_TYPE_LABELS } from "@/types/game";
import { CATEGORY_LABELS, INTENSITY_LABELS } from "@/types/challenge";
import type { Player } from "@/types/player";
import { renderChallengeText } from "@/lib/game/challenge-filter";
import { describeTeam, teamNames } from "@/lib/game/teams";
import { PlayerToken } from "@/components/players/PlayerToken";
import { ChallengeTimer } from "@/components/challenges/ChallengeTimer";
import { SkipControls } from "@/components/safety/SkipControls";
import { Announcer } from "@/components/ui/Announcer";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { WILDCARDS } from "@/data/modifiers";
import { cn } from "@/lib/cn";

export function ResultScreen({
  result,
  players,
  paused,
  onResolve,
  onReroll,
  onPause,
  scoringEnabled,
}: {
  result: SpinResult;
  players: Player[];
  paused: boolean;
  onResolve: (outcome: RoundOutcome, winnerIds?: string[]) => void;
  onReroll: () => void;
  onPause: () => void;
  scoringEnabled: boolean;
}) {
  const reduced = useReducedMotion();
  const [showRules, setShowRules] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const selected = result.selectedPlayerIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const [teamA, teamB] = teamNames();

  const text = useMemo(
    () =>
      renderChallengeText(
        result.challenge.text,
        selected.map((p) => p.name),
        result.teams ? teamA : undefined,
      ),
    [result, selected, teamA],
  );

  const duration =
    result.modifier?.durationSeconds ?? result.challenge.durationSeconds;

  const wildcard = result.wildcard
    ? WILDCARDS.find((w) => w.effect === result.wildcard)
    : null;

  const headline = result.teams
    ? `${teamA} vs ${teamB}`
    : selected.length > 0
      ? selected.map((p) => p.name).join(" + ")
      : "Everyone";

  const isVersus = result.roundType === "versus" && selected.length === 2;
  const isTeam = Boolean(result.teams);

  return (
    <motion.div
      data-testid="result-screen"
      initial={reduced ? false : { opacity: 0, y: 26, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="ror-panel relative w-full max-w-2xl rounded-card p-5 sm:p-7"
    >
      <Announcer message={`${headline}. ${text}`} />

      <div className="flex items-center justify-between gap-3">
        <span className="rounded-pill border border-trim/40 px-3 py-1 text-[0.6rem] uppercase tracking-[0.22em] text-trim">
          Round {result.roundNumber} · {ROUND_TYPE_LABELS[result.roundType]}
        </span>
        <span className="text-[0.6rem] uppercase tracking-[0.18em] text-ink-faint">
          {CATEGORY_LABELS[result.challenge.category]} ·{" "}
          {INTENSITY_LABELS[result.challenge.intensity]}
        </span>
      </div>

      {/* Who is playing */}
      {isTeam ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <TeamBlock
            name={teamA}
            ids={result.teams!.a}
            players={players}
            highlight
          />
          <TeamBlock name={teamB} ids={result.teams!.b} players={players} />
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
          {selected.length > 0 ? (
            selected.map((p, i) => (
              <div key={p.id} className="flex items-center gap-4">
                {i > 0 ? (
                  <span
                    aria-hidden
                    className="ror-display text-2xl text-ink-faint"
                  >
                    {isVersus ? "vs" : "+"}
                  </span>
                ) : null}
                <PlayerToken player={p} size="lg" showName highlighted />
              </div>
            ))
          ) : (
            <span className="ror-display text-3xl text-trim">Everyone</span>
          )}
        </div>
      )}

      <h2 className="ror-display mt-6 text-center text-2xl leading-tight text-ink sm:text-4xl">
        {headline}
      </h2>

      <p
        data-testid="challenge-text"
        className="mt-4 text-balance text-center text-lg leading-relaxed text-ink sm:text-2xl"
      >
        {text}
      </p>

      {result.modifier && result.modifier.id !== "no-modifier" ? (
        <p className="mt-4 text-center">
          <span className="rounded-pill bg-neon/15 px-4 py-1.5 text-xs uppercase tracking-[0.18em] text-neon">
            {result.modifier.label}
          </span>
          <span className="mt-2 block text-xs text-ink-faint">
            {result.modifier.description}
          </span>
        </p>
      ) : null}

      {wildcard ? (
        <div className="mt-4 rounded-2xl border border-[rgb(var(--ror-neon-2))]/40 bg-[rgb(var(--ror-neon-2))]/10 p-4 text-center">
          <p className="ror-display text-sm tracking-[0.2em] text-[rgb(var(--ror-neon-2))]">
            Wildcard · {wildcard.label}
          </p>
          <p className="mt-1 text-xs text-ink-dim">{wildcard.description}</p>
        </div>
      ) : null}

      {duration ? (
        <div className="mt-6 flex justify-center">
          <ChallengeTimer seconds={duration} paused={paused} />
        </div>
      ) : null}

      {scoringEnabled && (isVersus || isTeam) ? (
        <div className="mt-6">
          <p className="mb-2 text-center text-xs uppercase tracking-[0.18em] text-ink-faint">
            Who won?
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {(isTeam
              ? [
                  { id: "team-a", label: teamA },
                  { id: "team-b", label: teamB },
                ]
              : selected.map((p) => ({ id: p.id, label: p.name }))
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={winner === option.id}
                onClick={() =>
                  setWinner(winner === option.id ? null : option.id)
                }
                className={cn(
                  "ror-tap rounded-pill border px-4 py-2 text-xs font-semibold",
                  winner === option.id
                    ? "border-trim bg-trim/15 text-trim"
                    : "border-white/10 text-ink-dim hover:border-white/30",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <SkipControls
        className="mt-7"
        allowsSkip={result.challenge.allowsSkip}
        onComplete={() => {
          const winnerIds = isTeam
            ? winner === "team-a"
              ? result.teams!.a
              : winner === "team-b"
                ? result.teams!.b
                : undefined
            : winner
              ? [winner]
              : undefined;
          onResolve("completed", winnerIds);
        }}
        onSkip={() => onResolve("skipped")}
        onReroll={onReroll}
        onPause={onPause}
        onViewRules={() => setShowRules((s) => !s)}
      />

      {showRules ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm text-ink-dim">
          <p className="font-semibold text-ink">How this round works</p>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed">
            <li>· {ROUND_TYPE_LABELS[result.roundType]} round.</li>
            <li>
              · {result.challenge.participantType === "everyone"
                ? "Everyone still in the game takes part."
                : result.challenge.participantType === "team"
                  ? "Both teams take part. The group decides the winner."
                  : `${selected.length} player${selected.length === 1 ? "" : "s"} selected.`}
            </li>
            {duration ? <li>· Timer: {duration} seconds. Tap the dial to start.</li> : null}
            <li>· Skipping is always allowed and never costs anything.</li>
            <li>· Reroll gives a fresh spin for the same round.</li>
          </ul>
        </div>
      ) : null}
    </motion.div>
  );
}

function TeamBlock({
  name,
  ids,
  players,
  highlight,
}: {
  name: string;
  ids: string[];
  players: Player[];
  highlight?: boolean;
}) {
  const roster = ids
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  return (
    <div
      className={cn(
        "rounded-2xl border p-3",
        highlight ? "border-trim/50 bg-trim/5" : "border-neon/40 bg-neon/5",
      )}
    >
      <p className="ror-display text-sm tracking-[0.16em] text-ink">{name}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {roster.map((p) => (
          <PlayerToken key={p.id} player={p} size="sm" />
        ))}
      </div>
      <p className="mt-2 text-xs text-ink-faint">{describeTeam(ids, players)}</p>
    </div>
  );
}
