"use client";

import { cn } from "@/lib/cn";

/**
 * Errors always explain the fix, not just the failure.
 */
export function ErrorNotice({
  message,
  hint,
  onDismiss,
  className,
}: {
  message: string;
  hint?: string;
  onDismiss?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-danger/40 bg-danger/10 p-4",
        className,
      )}
    >
      <span aria-hidden className="mt-0.5 text-lg">
        ⚠️
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{message}</p>
        {hint ? (
          <p className="mt-1 text-xs leading-relaxed text-ink-dim">{hint}</p>
        ) : null}
      </div>
      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="ror-tap -m-2 shrink-0 rounded-full p-2 text-ink-faint hover:text-ink"
        >
          ✕
        </button>
      ) : null}
    </div>
  );
}
