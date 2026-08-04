"use client";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/**
 * Complete and Skip are deliberately the same size and weight. Skipping is a
 * first-class choice, not a lesser one — no penalty, no explanation, no sound
 * that draws attention to it.
 */
export function SkipControls({
  onComplete,
  onSkip,
  onReroll,
  onPause,
  onViewRules,
  allowsSkip = true,
  className,
}: {
  onComplete: () => void;
  onSkip: () => void;
  onReroll: () => void;
  onPause: () => void;
  onViewRules?: () => void;
  allowsSkip?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("", className)}>
      <div className="grid grid-cols-2 gap-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          data-testid="complete-button"
          onClick={onComplete}
        >
          Complete
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          silent
          data-testid="skip-button"
          onClick={onSkip}
          disabled={!allowsSkip}
        >
          Skip
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Button size="sm" variant="ghost" data-testid="reroll-button" onClick={onReroll}>
          Reroll
        </Button>
        <Button size="sm" variant="ghost" data-testid="pause-button" onClick={onPause}>
          Pause
        </Button>
        <Button size="sm" variant="ghost" onClick={onViewRules}>
          Rules
        </Button>
      </div>

      <p className="mt-3 text-center text-[0.7rem] uppercase tracking-[0.18em] text-ink-faint">
        Skipping is always allowed.
      </p>
    </div>
  );
}
