"use client";

import Link from "next/link";
import type { Audience } from "@/types/challenge";
import { packsForAudience } from "@/data/challenges";
import { useSettingsStore } from "@/store/settings-store";
import { cn } from "@/lib/cn";

export function PackSelector({
  audience,
  selected,
  onChange,
}: {
  audience: Audience;
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const customPacks = useSettingsStore((s) => s.customPacks);
  const packs = packsForAudience(audience, customPacks);

  const standard = packs.filter((p) => p.audience === "standard");
  const adult = packs.filter((p) => p.audience === "adult");

  const toggle = (id: string) => {
    const next = selected.includes(id)
      ? selected.filter((p) => p !== id)
      : [...selected, id];
    // Never let the player end up with zero packs.
    onChange(next.length > 0 ? next : selected);
  };

  const total = packs
    .filter((p) => selected.includes(p.id))
    .reduce((sum, p) => sum + p.challenges.length, 0);

  return (
    <div>
      <Group
        title="Standard packs"
        packs={standard}
        selected={selected}
        onToggle={toggle}
      />

      {audience === "adult" && adult.length > 0 ? (
        <Group
          title="After Dark packs"
          hint="18+ only. These are never available in standard games."
          packs={adult}
          selected={selected}
          onToggle={toggle}
          adult
        />
      ) : null}

      <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
        <span>
          {total} challenge{total === 1 ? "" : "s"} in play.
        </span>
        <Link href="/custom-packs" className="text-neon underline-offset-4 hover:underline">
          Build your own pack
        </Link>
      </p>
    </div>
  );
}

function Group({
  title,
  hint,
  packs,
  selected,
  onToggle,
  adult,
}: {
  title: string;
  hint?: string;
  packs: ReturnType<typeof packsForAudience>;
  selected: string[];
  onToggle: (id: string) => void;
  adult?: boolean;
}) {
  if (packs.length === 0) return null;

  return (
    <div className="mt-4 first:mt-0">
      <h3 className="ror-display text-sm text-trim">{title}</h3>
      {hint ? <p className="mt-1 text-xs text-ink-faint">{hint}</p> : null}

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {packs.map((pack) => {
          const on = selected.includes(pack.id);
          return (
            <button
              key={pack.id}
              type="button"
              aria-pressed={on}
              data-testid={`pack-${pack.id}`}
              onClick={() => onToggle(pack.id)}
              className={cn(
                "flex items-start gap-3 rounded-2xl border p-3 text-left transition-colors",
                on
                  ? adult
                    ? "border-accent bg-accent/10"
                    : "border-trim bg-trim/10"
                  : "border-white/8 bg-white/[0.02] hover:border-white/25",
              )}
            >
              <span aria-hidden className="text-2xl">
                {pack.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {pack.title}
                  </span>
                  {pack.isCustom ? (
                    <span className="rounded-pill bg-white/10 px-2 py-0.5 text-[0.55rem] uppercase tracking-widest text-ink-faint">
                      Custom
                    </span>
                  ) : null}
                  {on ? (
                    <span aria-hidden className="ml-auto text-xs text-trim">
                      ✓
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-faint">
                  {pack.description}
                </span>
                <span className="mt-1 block text-[0.65rem] uppercase tracking-[0.14em] text-ink-faint">
                  {pack.challenges.length} challenges
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
