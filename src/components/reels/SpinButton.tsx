"use client";

import { cn } from "@/lib/cn";
import { useAudio } from "@/hooks/useAudio";

/**
 * The illuminated spin button. Triggers exactly the same spin function as the
 * lever — neither is a shortcut for the other.
 */
export function SpinButton({
  onSpin,
  disabled,
  spinning,
  reduced,
  label = "Spin",
  testId = "spin-button",
}: {
  onSpin: () => void;
  disabled?: boolean;
  spinning?: boolean;
  reduced: boolean;
  label?: string;
  testId?: string;
}) {
  const { play, buzz } = useAudio();
  const ready = !disabled && !spinning;

  return (
    <button
      type="button"
      data-testid={testId}
      aria-label={`${label} the reels`}
      aria-disabled={!ready}
      disabled={!ready}
      onClick={() => {
        if (!ready) return;
        play("button-press");
        buzz(14);
        onSpin();
      }}
      className={cn(
        "group relative grid h-20 w-full max-w-[22rem] place-items-center rounded-pill border-4 transition-all duration-150",
        "active:translate-y-1 active:brightness-90",
        ready
          ? "border-trim/70 cursor-pointer"
          : "border-white/15 cursor-not-allowed",
        ready && !reduced && "animate-pulse-ready",
      )}
      style={{
        background: ready
          ? "radial-gradient(ellipse at 50% 26%, #ff8593 0%, rgb(var(--ror-accent)) 46%, #740a19 100%)"
          : "radial-gradient(ellipse at 50% 26%, #4a3c40 0%, #33272c 60%, #1d1519 100%)",
        boxShadow: ready
          ? "0 14px 0 -2px #5c0812, 0 22px 40px -12px rgb(var(--ror-accent) / 0.7), inset 0 3px 0 rgb(255 255 255 / 0.35)"
          : "0 10px 0 -2px #140f11, inset 0 2px 0 rgb(255 255 255 / 0.08)",
      }}
    >
      <span
        className={cn(
          "ror-display text-2xl tracking-[0.32em] sm:text-3xl",
          ready ? "text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.6)]" : "text-ink-faint",
        )}
      >
        {spinning ? "…" : label.toUpperCase()}
      </span>

      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-8 top-2 h-4 rounded-pill bg-white/25 blur-[3px]"
      />
    </button>
  );
}
