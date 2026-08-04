"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { STORAGE_KEYS, writeSession } from "@/lib/storage/local";

/**
 * Entry warning for After Dark.
 *
 * This is a self-declaration, not identity verification, and the confirmation
 * is stored only for the current browser session by default.
 */
export function AgeGate({ onConfirm }: { onConfirm: () => void }) {
  const router = useRouter();

  return (
    <div className="ror-safe grid min-h-dvh place-items-center py-12">
      <div className="ror-panel w-full max-w-lg rounded-card p-6 text-center sm:p-8">
        <span aria-hidden className="text-5xl">
          🌙
        </span>

        <h1 className="ror-display mt-4 text-5xl leading-none text-accent sm:text-6xl">
          After Dark
        </h1>

        <p className="mt-5 text-base leading-relaxed text-ink">
          This section is intended for adults aged 18 and over.
        </p>

        <p className="mt-3 text-sm leading-relaxed text-ink-dim">
          By continuing, players confirm that everyone participating is at least
          18 and agrees to the selected game settings.
        </p>

        <div className="mt-7 grid gap-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            data-testid="age-confirm"
            onClick={() => {
              writeSession(STORAGE_KEYS.adultConfirmed, "1");
              onConfirm();
            }}
          >
            I am 18 or over
          </Button>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            data-testid="age-back"
            onClick={() => router.push("/play")}
          >
            Go back
          </Button>
        </div>

        <div className="mt-7 space-y-2 border-t border-white/10 pt-5 text-left text-xs leading-relaxed text-ink-faint">
          <p>
            Everyone can skip any challenge at any time, without giving a reason
            and without any penalty.
          </p>
          <p>
            Any player can pause the game, disable a category, change their own
            comfort settings or leave the active pool.
          </p>
          <p>
            This confirmation is remembered only until you close this tab. It is
            a self-declaration and is not age verification.
          </p>
        </div>
      </div>
    </div>
  );
}
