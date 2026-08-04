"use client";

import { ROUND_TYPE_LABELS } from "@/types/game";
import { RoundController } from "@/components/game/RoundController";
import { SlotMachine } from "@/components/reels/SlotMachine";
import { useGameStore } from "@/store/game-store";

/**
 * Group Party. The round generator alternates solo, pair, versus, team,
 * everyone, vote and wildcard rounds so a large group never sits through a
 * run of solo challenges.
 */
export default function GroupGamePage() {
  const currentResult = useGameStore((s) => s.currentResult);
  const history = useGameStore((s) => s.history);

  const recent = history.slice(-5);

  return (
    <RoundController mode="group">
      {({ spinning, disabled, spin, settle }) => (
        <div className="flex w-full flex-col items-center gap-5">
          {recent.length > 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-[0.6rem] uppercase tracking-[0.18em] text-ink-faint">
                Recent
              </span>
              {recent.map((r) => (
                <span
                  key={r.roundNumber}
                  className="rounded-pill border border-white/10 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.14em] text-ink-faint"
                >
                  {ROUND_TYPE_LABELS[r.roundType]}
                </span>
              ))}
            </div>
          ) : null}

          <SlotMachine
            result={currentResult}
            spinning={spinning}
            disabled={disabled}
            onSpin={spin}
            onSettled={settle}
            title="Group Party"
          />
        </div>
      )}
    </RoundController>
  );
}
