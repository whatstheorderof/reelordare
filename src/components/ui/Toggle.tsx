"use client";

import { cn } from "@/lib/cn";
import { useAudio } from "@/hooks/useAudio";

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  const { play } = useAudio();

  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3 transition-colors",
        !disabled && "hover:border-trim/30",
        disabled && "cursor-not-allowed opacity-45",
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => {
          play("menu-move");
          onChange(!checked);
        }}
        className={cn(
          "relative mt-0.5 h-7 w-12 shrink-0 rounded-pill border transition-colors",
          checked
            ? "border-neon/60 bg-neon/30"
            : "border-white/15 bg-black/40",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full transition-all duration-200",
            checked
              ? "left-[calc(100%-1.5rem)] bg-neon shadow-glow"
              : "left-1 bg-ink-faint",
          )}
        />
      </button>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description ? (
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-faint">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
