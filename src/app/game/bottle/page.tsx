"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RoundType } from "@/types/game";
import { RoundController } from "@/components/game/RoundController";
import { BottleBoard } from "@/components/bottle/BottleBoard";
import {
  TruthOrDareChoice,
  TOD_CATEGORIES,
  type TodChoice,
} from "@/components/bottle/TruthOrDareChoice";
import { useGameStore } from "@/store/game-store";

const SUBMODE_LABELS: Record<string, string> = {
  traditional: "Traditional",
  "truth-or-dare": "Truth or Dare",
  double: "Double Bottle",
  pass: "Pass the Bottle",
  "rapid-fire": "Rapid Fire",
  elimination: "Elimination Bottle",
};

export default function BottleGamePage() {
  const players = useGameStore((s) => s.players);
  const currentResult = useGameStore((s) => s.currentResult);
  const activePlayerId = useGameStore((s) => s.activePlayerId);
  const eliminated = useGameStore((s) => s.eliminatedPlayerIds);
  const settings = useGameStore((s) => s.settings);
  const status = useGameStore((s) => s.status);
  const spinAction = useGameStore((s) => s.spin);
  const rerollAction = useGameStore((s) => s.reroll);
  const resolveRound = useGameStore((s) => s.resolveRound);

  const [awaitingChoice, setAwaitingChoice] = useState(false);
  const settleRef = useRef<(() => void) | null>(null);

  const subMode = settings.bottleSubMode;
  const isDouble = subMode === "double";

  // The bottle must never point back at the spinner unless self-selection is on.
  const excludeIds =
    !settings.allowSelfSelection && activePlayerId ? [activePlayerId] : [];

  const forcedRoundType: RoundType | undefined = isDouble ? "pair" : undefined;

  const spinWithRules = useCallback(() => {
    spinAction({ excludeIds, forcedRoundType });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinAction, excludeIds.join(","), forcedRoundType]);

  const handleSettled = (settle: () => void) => {
    settleRef.current = settle;
    if (subMode === "truth-or-dare") {
      setAwaitingChoice(true);
      return;
    }
    settle();
  };

  const handleChoice = (choice: TodChoice) => {
    setAwaitingChoice(false);
    const result = useGameStore.getState().currentResult;
    if (!result) return;

    if (choice === "pass") {
      resolveRound("skipped");
      return;
    }

    const categories = TOD_CATEGORIES[choice];
    if (!categories) {
      settleRef.current?.();
      return;
    }

    // Re-roll the challenge for the same player, restricted to their choice.
    const playerIds = result.selectedPlayerIds;
    rerollAction();
    const next = spinAction({
      forcedPlayerIds: playerIds,
      forcedRoundType: "solo",
      forcedCategories: categories,
    });
    if (next) window.setTimeout(() => settleRef.current?.(), 30);
    else settleRef.current?.();
  };

  // Rapid Fire keeps the game moving without waiting for another tap.
  useEffect(() => {
    if (subMode !== "rapid-fire") return;
    if (status !== "ready") return;
    if (useGameStore.getState().currentRound === 0) return;
    const id = window.setTimeout(() => spinWithRules(), 1400);
    return () => window.clearTimeout(id);
  }, [subMode, status, spinWithRules]);

  const target = currentResult?.selectedPlayerIds[0] ?? null;
  const target2 = isDouble ? (currentResult?.selectedPlayerIds[1] ?? null) : null;

  return (
    <RoundController mode="bottle" onSpinRequest={() => spinWithRules()}>
      {({ spinning, disabled, spin, settle }) => (
        <div className="flex w-full flex-col items-center gap-4">
          <p className="rounded-pill border border-trim/30 px-3 py-1 text-[0.6rem] uppercase tracking-[0.22em] text-trim">
            {SUBMODE_LABELS[subMode] ?? "Bottle"}
            {settings.bottleFairnessAssist ? " · Fair play on" : ""}
          </p>

          {awaitingChoice && target ? (
            <TruthOrDareChoice
              player={players.find((p) => p.id === target)!}
              onChoose={handleChoice}
            />
          ) : (
            <BottleBoard
              players={players.filter((p) => p.isActive)}
              targetPlayerId={target}
              secondTargetPlayerId={target2}
              spinning={spinning}
              disabled={disabled}
              activePlayerId={activePlayerId}
              selectedIds={currentResult?.selectedPlayerIds ?? []}
              eliminatedIds={eliminated}
              cosmeticId={settings.bottleCosmetic}
              onSpin={spin}
              onSettled={() => handleSettled(settle)}
            />
          )}
        </div>
      )}
    </RoundController>
  );
}
