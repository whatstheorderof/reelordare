"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReelKind, ReelSymbol } from "@/types/game";
import { cn } from "@/lib/cn";

export const REEL_ITEM_HEIGHT = 92;

const KIND_LABELS: Record<ReelKind, string> = {
  player1: "Player 1",
  player2: "Player 2",
  category: "Category",
  challenge: "Challenge",
  difficulty: "Difficulty",
  modifier: "Modifier",
};

export type ReelProps = {
  kind: ReelKind;
  symbols: ReelSymbol[];
  targetIndex: number;
  spinning: boolean;
  /** Delay before this reel begins to settle, in ms. */
  stopDelay: number;
  /** Total travel time once settling starts. */
  duration: number;
  reduced: boolean;
  onSettled?: () => void;
};

/**
 * A single reel. The result is decided before any animation runs — this
 * component only animates toward `targetIndex`, it never picks anything.
 */
export function Reel({
  kind,
  symbols,
  targetIndex,
  spinning,
  stopDelay,
  duration,
  reduced,
  onSettled,
}: ReelProps) {
  const [offset, setOffset] = useState(0);
  const [settling, setSettling] = useState(false);
  const [blur, setBlur] = useState(0);
  const rafRef = useRef<number | null>(null);
  const timers = useRef<number[]>([]);

  // Three copies so the strip can scroll continuously without a visible seam.
  const strip = useMemo(
    () => [...symbols, ...symbols, ...symbols],
    [symbols],
  );

  const finalOffset = (symbols.length + targetIndex) * REEL_ITEM_HEIGHT;

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };

    if (!spinning) {
      clearTimers();
      setSettling(false);
      setBlur(0);
      setOffset(finalOffset);
      return;
    }

    if (reduced) {
      // Reduced motion: a short fade to the result, no spinning blur.
      setBlur(0);
      setSettling(true);
      setOffset(finalOffset);
      const t = window.setTimeout(() => onSettled?.(), stopDelay * 0.3 + 120);
      timers.current.push(t);
      return clearTimers;
    }

    // Phase 1 — free spin: continuous scroll with motion blur.
    setSettling(false);
    setBlur(7);
    const loopLength = symbols.length * REEL_ITEM_HEIGHT;
    const start = performance.now();
    const speed = 2.6 + (kind === "challenge" ? 0.4 : 0); // px per ms

    const tick = (now: number) => {
      const travelled = (now - start) * speed;
      setOffset(travelled % loopLength);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    // Phase 2 — settle: hand over to a CSS transition with overshoot.
    const settle = window.setTimeout(() => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      setBlur(2);
      setSettling(true);
      setOffset(finalOffset);
      const soft = window.setTimeout(() => setBlur(0), duration * 0.6);
      const done = window.setTimeout(() => onSettled?.(), duration);
      timers.current.push(soft, done);
    }, stopDelay);
    timers.current.push(settle);

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, finalOffset, reduced, stopDelay, duration, symbols.length]);

  return (
    <div className="flex min-w-0 flex-1 flex-col items-center">
      <span className="mb-1.5 text-[0.55rem] uppercase tracking-[0.2em] text-trim/70">
        {KIND_LABELS[kind]}
      </span>

      <div
        className="relative w-full overflow-hidden rounded-2xl border border-trim/30 bg-reel"
        style={{ height: REEL_ITEM_HEIGHT, boxShadow: "var(--ror-shadow-inset)" }}
        role="img"
        aria-label={`${KIND_LABELS[kind]} reel: ${
          spinning ? "spinning" : symbols[targetIndex]?.label ?? ""
        }`}
      >
        <div
          className="will-change-transform"
          style={{
            transform: `translate3d(0, ${-offset}px, 0)`,
            filter: blur > 0 ? `blur(${blur}px)` : undefined,
            transition: settling
              ? `transform ${duration}ms cubic-bezier(0.13, 1.5, 0.36, 1)`
              : undefined,
          }}
        >
          {strip.map((symbol, i) => (
            <ReelItem key={`${symbol.key}-${i}`} symbol={symbol} kind={kind} />
          ))}
        </div>

        {/* Glass reflection over the reel window. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background:
              "linear-gradient(180deg, rgb(0 0 0 / 0.42) 0%, transparent 26%, transparent 74%, rgb(0 0 0 / 0.42) 100%), linear-gradient(115deg, rgb(255 255 255 / 0.22) 0%, transparent 42%)",
          }}
        />
      </div>
    </div>
  );
}

function ReelItem({ symbol, kind }: { symbol: ReelSymbol; kind: ReelKind }) {
  const isChallenge = kind === "challenge";

  return (
    <div
      className="flex flex-col items-center justify-center gap-0.5 px-2 text-center"
      style={{ height: REEL_ITEM_HEIGHT }}
    >
      {symbol.emoji ? (
        <span aria-hidden className="text-2xl leading-none">
          {symbol.emoji}
        </span>
      ) : null}
      <span
        className={cn(
          "ror-display w-full break-words leading-[1.05] text-[rgb(var(--ror-reel-ink))]",
          isChallenge ? "text-[0.72rem] sm:text-xs" : "text-sm sm:text-base",
        )}
        style={symbol.colour ? { color: symbol.colour } : undefined}
      >
        {symbol.label}
      </span>
      {symbol.sublabel ? (
        <span className="text-[0.55rem] uppercase tracking-[0.16em] text-[rgb(var(--ror-reel-ink))]/55">
          {symbol.sublabel}
        </span>
      ) : null}
    </div>
  );
}
