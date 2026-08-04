"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useAudio } from "@/hooks/useAudio";

const TRAVEL = 120;
/** Fraction of full travel that counts as a committed pull. */
const ACTIVATION = 0.62;

/**
 * Physical-feeling slot machine lever.
 *
 * Drag down with mouse or touch; the handle resists slightly, and the spin
 * only fires once the pull crosses the activation threshold. Fully operable
 * from the keyboard for anyone who cannot drag.
 */
export function Lever({
  onPull,
  disabled,
  reduced,
}: {
  onPull: () => void;
  disabled?: boolean;
  reduced: boolean;
}) {
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [armed, setArmed] = useState(false);
  const startY = useRef(0);
  const firedRef = useRef(false);
  const { play, buzz } = useAudio();

  const release = useCallback(() => {
    setDragging(false);
    const crossed = pull >= TRAVEL * ACTIVATION;
    setPull(0);
    setArmed(false);
    if (crossed && !firedRef.current && !disabled) {
      firedRef.current = true;
      play("lever-clunk");
      buzz([18, 40, 26]);
      onPull();
      window.setTimeout(() => {
        firedRef.current = false;
        play("lever-return");
      }, 260);
    }
  }, [pull, disabled, onPull, play, buzz]);

  useEffect(() => {
    if (!dragging) return;

    const move = (clientY: number) => {
      // Resistance: the handle gives less the further it travels.
      const raw = clientY - startY.current;
      const eased = raw <= 0 ? 0 : TRAVEL * (1 - Math.exp(-raw / (TRAVEL * 0.75)));
      const next = Math.min(TRAVEL, eased);
      setPull(next);
      const nowArmed = next >= TRAVEL * ACTIVATION;
      setArmed((prev) => {
        if (nowArmed && !prev) buzz(8);
        return nowArmed;
      });
    };

    const onMouseMove = (e: MouseEvent) => move(e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      // Stop the page scrolling behind the gesture.
      e.preventDefault();
      const touch = e.touches[0];
      if (touch) move(touch.clientY);
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", release);
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", release);
    window.addEventListener("touchcancel", release);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", release);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
    };
  }, [dragging, release, buzz]);

  const begin = (clientY: number) => {
    if (disabled) return;
    startY.current = clientY;
    setDragging(true);
  };

  const keyboardPull = () => {
    if (disabled) return;
    setPull(TRAVEL);
    setArmed(true);
    play("lever-clunk");
    buzz([18, 40, 26]);
    onPull();
    window.setTimeout(() => {
      setPull(0);
      setArmed(false);
      play("lever-return");
    }, 300);
  };

  const progress = pull / TRAVEL;

  return (
    <div
      className={cn(
        "relative flex h-full select-none flex-col items-center justify-start",
        disabled && "opacity-45",
      )}
      style={{ width: 72 }}
    >
      {/* Mounting post */}
      <div
        aria-hidden
        className="absolute top-8 h-[calc(100%-4rem)] w-3 rounded-pill ror-chrome-surface"
      />
      <div
        aria-hidden
        className="absolute bottom-4 h-10 w-14 rounded-2xl border border-black/40 ror-chrome-surface"
      />

      {/* Large hit area so the lever is easy to grab on a phone. */}
      <button
        type="button"
        data-testid="lever"
        aria-label="Pull the lever to spin"
        disabled={disabled}
        onMouseDown={(e) => {
          e.preventDefault();
          begin(e.clientY);
        }}
        onTouchStart={(e) => begin(e.touches[0]?.clientY ?? 0)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
            e.preventDefault();
            keyboardPull();
          }
        }}
        className="no-touch-scroll relative z-10 flex w-full cursor-grab flex-col items-center pt-2 active:cursor-grabbing disabled:cursor-not-allowed"
        style={{ height: TRAVEL + 96 }}
      >
        <span
          className="flex flex-col items-center"
          style={{
            transform: `translate3d(0, ${pull}px, 0)`,
            transition:
              dragging || reduced ? undefined : "transform 300ms cubic-bezier(0.2,1.6,0.4,1)",
          }}
        >
          {/* Ball */}
          <span
            className={cn(
              "grid h-14 w-14 place-items-center rounded-full border-2 transition-colors",
              armed ? "border-trim" : "border-black/40",
            )}
            style={{
              background: armed
                ? "radial-gradient(circle at 32% 28%, #ff9aa6, rgb(var(--ror-accent)) 62%, #6b0d1a 100%)"
                : "radial-gradient(circle at 32% 28%, #ff8f9c, rgb(var(--ror-accent)) 58%, #56060f 100%)",
              boxShadow: armed
                ? "0 0 26px rgb(var(--ror-accent) / 0.85), inset 0 -6px 12px rgb(0 0 0 / 0.55)"
                : "0 10px 18px rgb(0 0 0 / 0.55), inset 0 -6px 12px rgb(0 0 0 / 0.55)",
            }}
          />
          {/* Shaft */}
          <span
            aria-hidden
            className="ror-chrome-surface -mt-1 w-3 rounded-pill border border-black/40"
            style={{ height: 88 }}
          />
        </span>
      </button>

      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute bottom-16 text-[0.55rem] uppercase tracking-[0.2em] transition-colors",
          armed ? "text-trim" : "text-ink-faint",
        )}
      >
        {armed ? "Release" : progress > 0.05 ? "Keep going" : "Pull"}
      </span>
    </div>
  );
}
