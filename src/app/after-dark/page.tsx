"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { GameMode } from "@/types/game";
import { AgeGate } from "@/components/safety/AgeGate";
import {
  ComfortSettings,
  IntensityPresetPicker,
} from "@/components/safety/ComfortSettings";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, SectionTitle } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { PackSelector } from "@/components/challenges/PackSelector";
import { useSettingsStore } from "@/store/settings-store";
import { STORAGE_KEYS, readSession } from "@/lib/storage/local";
import { cn } from "@/lib/cn";

const MODES: { id: GameMode; label: string; hint: string }[] = [
  { id: "hybrid", label: "Bottle + Reels", hint: "Signature mode" },
  { id: "bottle", label: "Spin the Bottle", hint: "Classic circle" },
  { id: "reels", label: "Reel Mode", hint: "Slot machine" },
  { id: "group", label: "Group Party", hint: "Mixed rounds" },
];

export default function AfterDarkPage() {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState<boolean | null>(null);
  const [mode, setMode] = useState<GameMode>("hybrid");

  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);

  useEffect(() => {
    setConfirmed(readSession(STORAGE_KEYS.adultConfirmed) === "1");
  }, []);

  if (confirmed === null) {
    return (
      <div className="grid min-h-dvh place-items-center text-sm text-ink-faint">
        Loading…
      </div>
    );
  }

  if (!confirmed) {
    return <AgeGate onConfirm={() => setConfirmed(true)} />;
  }

  const adultSelected = settings.packIds.filter((id) => id.startsWith("ad-"));

  return (
    <div className="min-h-dvh pb-32">
      <PageHeader
        title="After Dark"
        subtitle="18+ · separate packs · always skippable"
        backHref="/play"
        backLabel="Exit"
      />

      <div className="ror-safe relative z-0 mx-auto mt-5 grid max-w-4xl gap-4">
        <div className="rounded-card border border-accent/40 bg-accent/10 p-4">
          <p className="ror-display text-sm tracking-[0.16em] text-accent-soft">
            Everyone stays in control
          </p>
          <ul className="mt-2 space-y-1 text-xs leading-relaxed text-ink-dim">
            <li>· Any player can skip anything, with no reason and no penalty.</li>
            <li>· Any player can pause, reroll, or leave the active pool.</li>
            <li>· Any player can disable a category mid-game from the pause menu.</li>
            <li>· Each player&apos;s own comfort settings override the host&apos;s.</li>
          </ul>
        </div>

        <Panel>
          <SectionTitle hint="Sets the packs and intensity ceiling. You can fine-tune below.">
            Intensity
          </SectionTitle>
          <IntensityPresetPicker
            value={settings.adultIntensity}
            onChange={(preset) =>
              update({
                adultIntensity: preset.id,
                maxIntensity: preset.maxIntensity,
                packIds:
                  preset.packIds.length > 0 ? preset.packIds : settings.packIds,
                enabledCategories: Array.from(
                  new Set([...settings.enabledCategories, "after-dark" as const]),
                ),
              })
            }
          />
        </Panel>

        <Panel>
          <SectionTitle hint="Every one of these is off unless you switch it on.">
            Safety controls
          </SectionTitle>
          <ComfortSettings
            safety={settings.safety}
            onChange={(patch) =>
              update({ safety: { ...settings.safety, ...patch } })
            }
          />
        </Panel>

        <Panel>
          <SectionTitle hint="Adult packs are never available outside After Dark.">
            Packs
          </SectionTitle>
          <PackSelector
            audience="adult"
            selected={settings.packIds}
            onChange={(packIds) => update({ packIds })}
          />
          {adultSelected.length === 0 ? (
            <p className="mt-3 rounded-2xl border border-warn/40 bg-warn/10 p-3 text-xs text-ink-dim">
              No After Dark packs are selected, so this will play exactly like a
              standard game. Pick at least one adult pack above if that is not
              what you want.
            </p>
          ) : null}
        </Panel>

        <Panel>
          <SectionTitle>Mode</SectionTitle>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={mode === m.id}
                onClick={() => setMode(m.id)}
                className={cn(
                  "rounded-2xl border p-3 text-left transition-colors",
                  mode === m.id
                    ? "border-accent bg-accent/10"
                    : "border-white/8 bg-white/[0.02] hover:border-white/25",
                )}
              >
                <span className="block text-sm font-semibold text-ink">
                  {m.label}
                </span>
                <span className="mt-0.5 block text-[0.68rem] text-ink-faint">
                  {m.hint}
                </span>
              </button>
            ))}
          </div>
        </Panel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-accent/30 bg-base/90 backdrop-blur-xl">
        <div className="ror-safe mx-auto flex max-w-4xl items-center gap-3 py-3">
          <p className="min-w-0 flex-1 truncate text-xs text-ink-faint">
            Skipping is always allowed.
          </p>
          <Button
            variant="primary"
            size="lg"
            data-testid="after-dark-continue"
            onClick={() =>
              router.push(`/setup?mode=${mode}&audience=adult`)
            }
          >
            Continue to players
          </Button>
        </div>
      </div>
    </div>
  );
}
