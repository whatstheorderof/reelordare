"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { RoundController } from "@/components/game/RoundController";
import { BottleBoard } from "@/components/bottle/BottleBoard";
import { SlotMachine } from "@/components/reels/SlotMachine";
import { PlayerToken } from "@/components/players/PlayerToken";
import { useGameStore } from "@/store/game-store";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAudio } from "@/hooks/useAudio";

type Phase = "bottle" | "handover" | "reels-ready" | "reels";

/**
 * The signature mode. The bottle chooses who plays, that player walks the
 * challenge over to the machine, and the reels decide what happens.
 */
export default function HybridGamePage() {
  const players = useGameStore((s) => s.players);
  const currentResult = useGameStore((s) => s.currentResult);
  const activePlayerId = useGameStore((s) => s.activePlayerId);
  const eliminated = useGameStore((s) => s.eliminatedPlayerIds);
  const settings = useGameStore((s) => s.settings);
  const status = useGameStore((s) => s.status);

  const reduced = useReducedMotion();
  const { play } = useAudio();

  const [phase, setPhase] = useState<Phase>("bottle");
  const settleRef = useRef<(() => void) | null>(null);

  // A new round always restarts at the bottle.
  useEffect(() => {
    if (status === "ready") setPhase("bottle");
  }, [status]);

  const target = currentResult?.selectedPlayerIds[0] ?? null;
  const target2 =
    settings.useTwoBottlesInHybrid && currentResult?.selectedPlayerIds[1]
      ? currentResult.selectedPlayerIds[1]
      : null;

  const chosen = currentResult?.selectedPlayerIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const excludeIds =
    !settings.allowSelfSelection && activePlayerId ? [activePlayerId] : [];

  const onBottleSettled = () => {
    play("bottle-wobble");
    setPhase("handover");
    window.setTimeout(
      () => setPhase("reels-ready"),
      reduced ? 250 : 900,
    );
  };

  return (
    <RoundController mode="hybrid">
      {({ spinning, disabled, spin, settle }) => {
        settleRef.current = settle;
        const bottleSpinning = spinning && phase === "bottle";
        const reelsSpinning = spinning && phase === "reels";

        return (
          <div className="flex w-full flex-col items-center gap-5">
            <StepRail phase={phase} />

            {phase === "bottle" || phase === "handover" ? (
              <BottleBoard
                players={players.filter((p) => p.isActive)}
                targetPlayerId={target}
                secondTargetPlayerId={target2}
                spinning={bottleSpinning}
                disabled={disabled}
                activePlayerId={activePlayerId}
                selectedIds={currentResult?.selectedPlayerIds ?? []}
                eliminatedIds={eliminated}
                cosmeticId={settings.bottleCosmetic}
                onSpin={() => {
                  setPhase("bottle");
                  useGameStore.getState().spin({ excludeIds });
                }}
                onSettled={onBottleSettled}
                label="Spin the bottle"
              />
            ) : null}

            {phase === "handover" && chosen && chosen.length > 0 ? (
              <motion.div
                initial={reduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-2"
              >
                <div className="flex items-center gap-3">
                  {chosen.map((p) => (
                    <PlayerToken key={p.id} player={p} size="md" highlighted showName />
                  ))}
                </div>
                <p className="ror-display text-sm tracking-[0.2em] text-trim">
                  Heading to the machine…
                </p>
              </motion.div>
            ) : null}

            {phase === "reels-ready" || phase === "reels" ? (
              <div className="flex w-full flex-col items-center gap-4">
                {chosen && chosen.length > 0 ? (
                  <div className="flex items-center gap-3">
                    {chosen.map((p) => (
                      <PlayerToken
                        key={p.id}
                        player={p}
                        size="md"
                        highlighted
                        showName
                      />
                    ))}
                  </div>
                ) : null}

                <p className="text-center text-xs uppercase tracking-[0.2em] text-ink-faint">
                  {phase === "reels-ready"
                    ? "Pull the lever or press spin"
                    : "Rolling…"}
                </p>

                <SlotMachine
                  result={currentResult}
                  spinning={reelsSpinning}
                  disabled={phase !== "reels-ready"}
                  onSpin={() => setPhase("reels")}
                  onSettled={() => settleRef.current?.()}
                  title="Your Fate"
                />
              </div>
            ) : null}
          </div>
        );
      }}
    </RoundController>
  );
}

function StepRail({ phase }: { phase: Phase }) {
  const steps = [
    { id: "bottle", label: "Bottle picks" },
    { id: "handover", label: "Player steps up" },
    { id: "reels", label: "Reels decide" },
  ];
  const activeIndex =
    phase === "bottle" ? 0 : phase === "handover" ? 1 : 2;

  return (
    <ol className="flex flex-wrap items-center justify-center gap-2 text-[0.6rem] uppercase tracking-[0.18em]">
      {steps.map((step, i) => (
        <li key={step.id} className="flex items-center gap-2">
          <span
            className={
              i <= activeIndex
                ? "rounded-pill border border-trim/60 bg-trim/15 px-3 py-1 text-trim"
                : "rounded-pill border border-white/10 px-3 py-1 text-ink-faint"
            }
          >
            {step.label}
          </span>
          {i < steps.length - 1 ? (
            <span aria-hidden className="text-ink-faint">
              →
            </span>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
