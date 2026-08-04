"use client";

import Link from "next/link";
import { cn } from "@/lib/cn";

export function PageHeader({
  title,
  subtitle,
  backHref = "/",
  backLabel = "Back",
  right,
  className,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-trim/15 bg-base/85 backdrop-blur-xl",
        className,
      )}
    >
      <div className="ror-safe mx-auto flex max-w-6xl items-center gap-3 py-3">
        <Link
          href={backHref}
          aria-label={backLabel}
          className="ror-tap flex items-center justify-center rounded-full border border-trim/25 px-3 py-2 text-sm text-ink-dim transition-colors hover:border-trim/60 hover:text-ink"
        >
          <span aria-hidden>←</span>
          <span className="ml-2 hidden text-xs uppercase tracking-[0.16em] sm:inline">
            {backLabel}
          </span>
        </Link>

        <div className="min-w-0 flex-1">
          <h1 className="ror-display truncate text-lg text-ink sm:text-xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="truncate text-xs text-ink-faint">{subtitle}</p>
          ) : null}
        </div>

        {right}
      </div>
    </header>
  );
}
