"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { useGameStore } from "@/store/game-store";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const BULB_COUNT = 18;

export function SplashScreen() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const hasSavedSession = useGameStore((s) => s.hasSavedSession);
  const restoreSession = useGameStore((s) => s.restoreSession);
  const discardSavedSession = useGameStore((s) => s.discardSavedSession);
  const mode = useGameStore((s) => s.mode);
  const [restoreFailed, setRestoreFailed] = useState(false);

  /**
   * Client-side navigation is essential here: a full page load would discard
   * the state we have just restored into the store.
   */
  const resume = () => {
    if (restoreSession()) {
      router.push(`/game/${useGameStore.getState().mode}`);
    } else {
      setRestoreFailed(true);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-12 text-center">
      <MarqueeFrame reduced={reduced} />

      <motion.div
        initial={reduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        <span className="mb-5 rounded-pill border border-trim/40 px-4 py-1.5 text-[0.65rem] uppercase tracking-[0.42em] text-trim">
          Party Game
        </span>

        <h1 className="ror-display ror-text-glow text-[clamp(3rem,15vw,9rem)] leading-[0.86] text-ink">
          Reel
          <span className="mx-[0.12em] text-accent">or</span>
          Dare
        </h1>

        <p className="ror-display mt-5 text-[clamp(0.9rem,3.4vw,1.5rem)] tracking-[0.34em] text-trim">
          Spin it. Reel it. Do it.
        </p>

        <p className="mt-8 text-xs uppercase tracking-[0.3em] text-ink-faint">
          a game by zaney.dev
        </p>

        <div className="mt-12 flex w-full max-w-xs flex-col gap-3">
          <Link
            href="/play"
            data-testid="play-cta"
            className="ror-tap ror-display flex w-full items-center justify-center rounded-pill border border-accent-soft/40 bg-accent px-7 py-4 text-base uppercase tracking-[0.18em] text-on-accent shadow-glow-accent transition-transform active:scale-[0.97]"
          >
            Play
          </Link>

          {hasSavedSession ? (
            <div className="rounded-2xl border border-neon/30 bg-neon/5 p-3 text-left">
              <p className="text-xs text-ink-dim">
                {restoreFailed
                  ? "That saved game could not be read, so it has been cleared. Start a new one below."
                  : `You have a game in progress (${mode}).`}
              </p>
              {!restoreFailed ? (
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="gold"
                    data-testid="resume-session"
                    onClick={resume}
                  >
                    Resume
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={discardSavedSession}
                  >
                    Discard
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex gap-3">
            <Link
              href="/how-to-play"
              className="ror-tap ror-display flex-1 rounded-pill border border-trim/25 px-4 py-3 text-xs uppercase tracking-[0.16em] text-ink-dim transition-colors hover:border-trim/60 hover:text-ink"
            >
              How to Play
            </Link>
            <Link
              href="/settings"
              className="ror-tap ror-display flex-1 rounded-pill border border-trim/25 px-4 py-3 text-xs uppercase tracking-[0.16em] text-ink-dim transition-colors hover:border-trim/60 hover:text-ink"
            >
              Settings
            </Link>
          </div>
        </div>

        <p className="mt-10 max-w-sm text-[0.7rem] leading-relaxed text-ink-faint">
          Casino styling only. No betting, no wagering, no real or virtual money.
        </p>
      </motion.div>
    </div>
  );
}

/** Decorative arcade-marquee bulbs around the edge of the splash. */
function MarqueeFrame({ reduced }: { reduced: boolean }) {
  const bulbs = Array.from({ length: BULB_COUNT });

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute inset-4 rounded-[2.5rem] border border-trim/20 sm:inset-8" />
      <div className="absolute inset-6 rounded-[2rem] border border-trim/10 sm:inset-10" />

      <div className="absolute inset-x-8 top-5 flex justify-between sm:inset-x-14 sm:top-9">
        {bulbs.map((_, i) => (
          <Bulb key={`t${i}`} index={i} reduced={reduced} />
        ))}
      </div>
      <div className="absolute inset-x-8 bottom-5 flex justify-between sm:inset-x-14 sm:bottom-9">
        {bulbs.map((_, i) => (
          <Bulb key={`b${i}`} index={i + 3} reduced={reduced} />
        ))}
      </div>
    </div>
  );
}

function Bulb({ index, reduced }: { index: number; reduced: boolean }) {
  return (
    <span
      className={cn(
        "h-1.5 w-1.5 rounded-full bg-trim sm:h-2 sm:w-2",
        !reduced && "animate-marquee-chase",
      )}
      style={{
        animationDelay: `${(index % 4) * 0.16}s`,
        boxShadow: "0 0 10px rgb(var(--ror-trim) / 0.8)",
      }}
    />
  );
}
