"use client";

import { cn } from "@/lib/cn";

/** Chasing marquee bulbs around the cabinet. Purely decorative. */
export function CabinetLights({
  active,
  reduced,
  count = 16,
  className,
}: {
  active: boolean;
  reduced: boolean;
  count?: number;
  className?: string;
}) {
  const bulbs = Array.from({ length: count });

  return (
    <div
      aria-hidden
      className={cn("flex items-center justify-between", className)}
    >
      {bulbs.map((_, i) => (
        <span
          key={i}
          className={cn(
            "h-2 w-2 rounded-full transition-colors duration-300",
            active && !reduced ? "animate-marquee-chase" : "",
          )}
          style={{
            backgroundColor: active
              ? "rgb(var(--ror-trim))"
              : "rgb(var(--ror-trim) / 0.28)",
            boxShadow: active ? "0 0 12px rgb(var(--ror-trim) / 0.9)" : "none",
            animationDelay: `${(i % 5) * 0.13}s`,
          }}
        />
      ))}
    </div>
  );
}
