"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { SpinResult } from "@/types/game";
import { Reel } from "./Reel";
import { Lever } from "./Lever";
import { SpinButton } from "./SpinButton";
import { CabinetLights } from "./CabinetLights";
import { cn } from "@/lib/cn";
import { useAudio } from "@/hooks/useAudio";
import { useReducedMotion, motionDuration } from "@/hooks/useReducedMotion";

export const TIMING = {
  reelAcceleration: 500,
  spinMin: 1500,
  spinMax: 2500,
  stopStagger: 300,
  settleDuration: 900,
  revealDelay: 400,
} as const;

export type SlotMachineProps = {
  result: SpinResult | null;
  spinning: boolean;
  onSpin: () => void;
  onSettled: () => void;
  disabled?: boolean;
  title?: string;
  /** Hides the lever on very narrow layouts where it would crowd the reels. */
  compact?: boolean;
};

/**
 * The cabinet. Both the lever and the button call the same `onSpin`; the reels
 * animate toward the already-generated result and report back when settled.
 */
export function SlotMachine({
  result,
  spinning,
  onSpin,
  onSettled,
  disabled,
  title = "Reel or Dare",
  compact,
}: SlotMachineProps) {
  const reduced = useReducedMotion();
  const { play, startReelLoop } = useAudio();
  const settledCount = useRef(0);
  const [shake, setShake] = useState(false);

  const reels = result?.reels ?? [];
  const reelCount = reels.length || 3;

  const spinLength = useMemo(
    () =>
      motionDuration(
        TIMING.spinMin + ((reelCount - 3) / 2) * (TIMING.spinMax - TIMING.spinMin),
        reduced,
      ),
    [reelCount, reduced],
  );

  const settleDuration = motionDuration(TIMING.settleDuration, reduced);
  const stagger = motionDuration(TIMING.stopStagger, reduced);

  useEffect(() => {
    if (!spinning) {
      setShake(false);
      return;
    }
    settledCount.current = 0;
    setShake(!reduced);
    const stopLoop = startReelLoop();
    return () => {
      stopLoop();
      setShake(false);
    };
  }, [spinning, reduced, startReelLoop]);

  // Space also works when the machine is the active control but the round is
  // mid-flow (Hybrid mode hands over to the reels after the bottle lands).
  useEffect(() => {
    if (disabled || spinning) return;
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
        onSpin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [disabled, spinning, onSpin]);

  const handleReelSettled = () => {
    settledCount.current += 1;
    play("reel-stop");
    if (settledCount.current >= reelCount) {
      window.setTimeout(
        () => onSettled(),
        motionDuration(TIMING.revealDelay, reduced),
      );
    }
  };

  return (
    <div className="flex w-full flex-col items-center">
      <div
        className={cn(
          "relative w-full max-w-3xl",
          shake && "animate-cabinet-shake",
        )}
      >
        {/* Cabinet shell */}
        <div className="ror-panel relative overflow-hidden rounded-cabinet px-4 pb-5 pt-4 sm:px-6 sm:pb-6">
          {/* Top marquee */}
          <div className="relative mb-4 rounded-2xl border border-trim/40 bg-[rgb(var(--ror-panel))] px-4 py-3 text-center">
            <CabinetLights
              active={spinning}
              reduced={reduced}
              count={14}
              className="absolute inset-x-4 top-1.5"
            />
            <h2 className="ror-display mt-3 text-xl tracking-[0.24em] text-trim sm:text-2xl">
              {title}
            </h2>
            <CabinetLights
              active={spinning}
              reduced={reduced}
              count={14}
              className="absolute inset-x-4 bottom-1.5"
            />
          </div>

          <div className="flex items-stretch gap-3">
            {/* Reel bank */}
            <div className="min-w-0 flex-1">
              <div
                className="rounded-2xl border border-black/50 bg-black/45 p-3"
                style={{ boxShadow: "var(--ror-shadow-inset)" }}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={reelCount}
                    layout
                    initial={reduced ? false : { opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.32 }}
                    className="flex gap-2"
                    data-testid="reel-bank"
                    data-reel-count={reelCount}
                  >
                    {reels.length > 0 ? (
                      reels.map((reel, i) => (
                        <Reel
                          key={`${reel.kind}-${i}`}
                          kind={reel.kind}
                          symbols={reel.symbols}
                          targetIndex={reel.targetIndex}
                          spinning={spinning}
                          stopDelay={spinLength + i * stagger}
                          duration={settleDuration}
                          reduced={reduced}
                          onSettled={handleReelSettled}
                        />
                      ))
                    ) : (
                      <IdleReels />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Payline */}
              <div
                aria-hidden
                className="mx-auto mt-2 h-0.5 w-[86%] rounded-pill bg-trim/40"
              />
            </div>

            {/* Lever */}
            {!compact ? (
              <div className="hidden shrink-0 sm:block">
                <Lever
                  onPull={onSpin}
                  disabled={disabled || spinning}
                  reduced={reduced}
                />
              </div>
            ) : null}
          </div>

          {/* Controls */}
          <div className="mt-5 flex flex-col items-center gap-3">
            <SpinButton
              onSpin={onSpin}
              disabled={disabled}
              spinning={spinning}
              reduced={reduced}
            />
            <p className="text-center text-[0.65rem] uppercase tracking-[0.18em] text-ink-faint">
              Press space to spin
              <span className="hidden sm:inline"> · or pull the lever</span>
            </p>
          </div>
        </div>

        {/* Mobile lever, below the cabinet where the thumb naturally sits. */}
        {!compact ? (
          <div className="mt-3 flex justify-center sm:hidden">
            <div className="ror-panel flex items-center gap-4 rounded-cabinet px-5 py-3">
              <span className="text-[0.6rem] uppercase tracking-[0.2em] text-ink-faint">
                Drag down
              </span>
              <div className="h-56">
                <Lever
                  onPull={onSpin}
                  disabled={disabled || spinning}
                  reduced={reduced}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function IdleReels() {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col items-center">
          <span className="mb-1.5 text-[0.55rem] uppercase tracking-[0.2em] text-trim/70">
            Ready
          </span>
          <div
            className="grid w-full place-items-center rounded-2xl border border-trim/30 bg-reel"
            style={{ height: 92, boxShadow: "var(--ror-shadow-inset)" }}
          >
            <span className="ror-display text-2xl text-[rgb(var(--ror-reel-ink))]/35">
              ★
            </span>
          </div>
        </div>
      ))}
    </>
  );
}
