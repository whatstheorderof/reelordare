"use client";

import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/hooks/useAudio";
import { cn } from "@/lib/cn";

/**
 * Circular countdown. Ticks are quiet, and the end tone is soft rather than a
 * sudden alarm.
 */
export function ChallengeTimer({
  seconds,
  paused,
  onComplete,
}: {
  seconds: number;
  paused?: boolean;
  onComplete?: () => void;
}) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);
  const { play } = useAudio();
  const lastTick = useRef(seconds);

  useEffect(() => {
    setRemaining(seconds);
    setRunning(false);
    lastTick.current = seconds;
  }, [seconds]);

  useEffect(() => {
    if (!running || paused) return;
    const id = window.setInterval(() => {
      setRemaining((r) => {
        const next = Math.max(0, r - 0.1);
        const whole = Math.ceil(next);
        if (whole !== lastTick.current && whole <= 5 && whole > 0) {
          lastTick.current = whole;
          play("timer-tick");
        }
        if (next === 0) {
          play("timer-end");
          onComplete?.();
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [running, paused, play, onComplete]);

  useEffect(() => {
    if (remaining === 0) setRunning(false);
  }, [remaining]);

  const progress = seconds > 0 ? remaining / seconds : 0;
  const circumference = 2 * Math.PI * 42;
  const display = Math.ceil(remaining);

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        data-testid="timer"
        onClick={() => {
          if (remaining === 0) {
            setRemaining(seconds);
            lastTick.current = seconds;
            setRunning(true);
          } else {
            setRunning((r) => !r);
          }
        }}
        aria-label={
          running ? "Pause the timer" : remaining === 0 ? "Restart the timer" : "Start the timer"
        }
        className="ror-tap relative grid h-28 w-28 place-items-center"
      >
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="rgb(var(--ror-ink) / 0.12)"
            strokeWidth="7"
          />
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke={
              progress > 0.35
                ? "rgb(var(--ror-neon))"
                : progress > 0.15
                  ? "rgb(var(--ror-warn))"
                  : "rgb(var(--ror-danger))"
            }
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            style={{ transition: "stroke-dashoffset 120ms linear" }}
          />
        </svg>
        <span className="relative flex flex-col items-center">
          <span
            className={cn(
              "ror-display text-3xl tabular-nums",
              remaining === 0 ? "text-danger" : "text-ink",
            )}
          >
            {display}
          </span>
          <span className="text-[0.55rem] uppercase tracking-[0.18em] text-ink-faint">
            {running ? "Tap to pause" : remaining === 0 ? "Time up" : "Tap to start"}
          </span>
        </span>
      </button>
    </div>
  );
}
