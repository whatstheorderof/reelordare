"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { GameFormat, GameMode } from "@/types/game";
import { STANDARD_CATEGORIES } from "@/types/game";
import { CATEGORY_LABELS, INTENSITY_LABELS } from "@/types/challenge";
import { FORMAT_CARDS } from "@/data/modes";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, SectionTitle } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PlayerSetup } from "@/components/players/PlayerSetup";
import { PackSelector } from "@/components/challenges/PackSelector";
import { BOTTLE_COSMETICS } from "@/data/cosmetics/bottles";
import { MIN_PLAYERS, useGameStore } from "@/store/game-store";
import { useSettingsStore } from "@/store/settings-store";
import { cn } from "@/lib/cn";

const MODES: GameMode[] = ["reels", "bottle", "hybrid", "group"];

const BOTTLE_SUBMODES = [
  { id: "traditional", label: "Traditional", hint: "The bottle picks. You decide what happens." },
  { id: "truth-or-dare", label: "Truth or Dare", hint: "Selected player chooses truth, dare, pass or mystery." },
  { id: "double", label: "Double Bottle", hint: "Two bottles select two different players." },
  { id: "pass", label: "Pass the Bottle", hint: "Whoever is selected spins next." },
  { id: "rapid-fire", label: "Rapid Fire", hint: "The next spin starts almost immediately." },
  { id: "elimination", label: "Elimination Bottle", hint: "Selected players face elimination challenges." },
] as const;

export function SetupFlow() {
  const router = useRouter();
  const params = useSearchParams();

  const urlMode = (params.get("mode") as GameMode) ?? "reels";
  const urlFormat = (params.get("format") as GameFormat) ?? "quick";
  const audience = params.get("audience") === "adult" ? "adult" : "standard";

  const [mode, setMode] = useState<GameMode>(
    MODES.includes(urlMode) ? urlMode : "reels",
  );
  const [format, setFormat] = useState<GameFormat>(urlFormat);
  const [customRounds, setCustomRounds] = useState(15);

  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.update);

  const players = useGameStore((s) => s.players);
  const startGame = useGameStore((s) => s.startGame);
  const error = useGameStore((s) => s.error);
  const clearError = useGameStore((s) => s.clearError);

  const activeCount = players.filter((p) => p.isActive).length;
  const canStart = activeCount >= MIN_PLAYERS;

  const categories = useMemo(
    () =>
      audience === "adult"
        ? [...STANDARD_CATEGORIES, "after-dark" as const]
        : STANDARD_CATEGORIES,
    [audience],
  );

  const start = () => {
    startGame({
      mode,
      format,
      audience,
      totalRounds: format === "custom" ? customRounds : undefined,
      settings,
    });
    if (useGameStore.getState().status === "ready") {
      router.push(`/game/${mode}`);
    }
  };

  return (
    <div className="min-h-dvh pb-36">
      <PageHeader
        title={audience === "adult" ? "After Dark Setup" : "Game Setup"}
        subtitle="Add players, choose a pack, configure the rules."
        backHref={audience === "adult" ? "/after-dark" : "/play"}
        backLabel="Back"
      />

      {/* `relative z-0` isolates the scrolling content into its own stacking
          context so nothing inside it — including Framer Motion's transient
          layout transforms — can ever paint over the action bar below. */}
      <div className="ror-safe relative z-0 mx-auto mt-5 grid max-w-5xl gap-4">
        {error ? (
          <ErrorNotice
            message={error.message}
            hint={error.hint}
            onDismiss={clearError}
          />
        ) : null}

        <Panel>
          <PlayerSetup />
        </Panel>

        <Panel>
          <SectionTitle hint="You can change this at any time from the pause menu.">
            Game Mode
          </SectionTitle>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MODES.map((m) => (
              <Choice
                key={m}
                active={mode === m}
                onClick={() => setMode(m)}
                testId={`mode-${m}`}
                title={
                  m === "reels"
                    ? "Reel Mode"
                    : m === "bottle"
                      ? "Bottle"
                      : m === "hybrid"
                        ? "Bottle + Reels"
                        : "Group Party"
                }
                hint={
                  m === "reels"
                    ? "Slot machine"
                    : m === "bottle"
                      ? "Classic circle"
                      : m === "hybrid"
                        ? "Signature"
                        : "3–8 players"
                }
              />
            ))}
          </div>
        </Panel>

        <Panel>
          <SectionTitle>Format</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-3">
            {FORMAT_CARDS.map((f) => (
              <Choice
                key={f.id}
                active={format === f.id}
                onClick={() => setFormat(f.id)}
                testId={`format-${f.id}`}
                title={f.title}
                hint={f.description}
                detail={f.detail}
              />
            ))}
          </div>

          {format === "custom" ? (
            <label className="mt-4 block text-sm">
              <span className="mb-2 flex justify-between">
                <span className="font-semibold text-ink">Number of rounds</span>
                <span className="tabular-nums text-ink-faint">{customRounds}</span>
              </span>
              <input
                type="range"
                min={3}
                max={60}
                value={customRounds}
                onChange={(e) => setCustomRounds(Number(e.target.value))}
                className="h-11 w-full"
                aria-label="Number of rounds"
              />
            </label>
          ) : null}

          {format === "elimination" ? (
            <label className="mt-4 block text-sm">
              <span className="mb-2 flex justify-between">
                <span className="font-semibold text-ink">
                  Eliminate every N rounds
                </span>
                <span className="tabular-nums text-ink-faint">
                  {settings.eliminationEveryNRounds}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={10}
                value={settings.eliminationEveryNRounds}
                onChange={(e) =>
                  updateSettings({
                    eliminationEveryNRounds: Number(e.target.value),
                  })
                }
                className="h-11 w-full"
                aria-label="Eliminate every N rounds"
              />
            </label>
          ) : null}
        </Panel>

        <Panel>
          <SectionTitle hint="Only the packs you select are used to build challenges.">
            Challenge Packs
          </SectionTitle>
          <PackSelector
            audience={audience}
            selected={settings.packIds}
            onChange={(packIds) => updateSettings({ packIds })}
          />
        </Panel>

        {(mode === "bottle" || mode === "hybrid") && (
          <Panel>
            <SectionTitle>Bottle Rules</SectionTitle>

            {mode === "bottle" ? (
              <div className="grid gap-2 sm:grid-cols-3">
                {BOTTLE_SUBMODES.map((s) => (
                  <Choice
                    key={s.id}
                    active={settings.bottleSubMode === s.id}
                    onClick={() => updateSettings({ bottleSubMode: s.id })}
                    title={s.label}
                    hint={s.hint}
                  />
                ))}
              </div>
            ) : (
              <Toggle
                label="Use two bottles for pair rounds"
                description="The first bottle picks player one, the second picks player two."
                checked={settings.useTwoBottlesInHybrid}
                onChange={(v) => updateSettings({ useTwoBottlesInHybrid: v })}
              />
            )}

            <h3 className="ror-display mt-5 text-sm text-trim">Spin object</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {BOTTLE_COSMETICS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={settings.bottleCosmetic === b.id}
                  onClick={() => updateSettings({ bottleCosmetic: b.id })}
                  className={cn(
                    "ror-tap flex items-center gap-2 rounded-pill border px-3 py-2 text-xs",
                    settings.bottleCosmetic === b.id
                      ? "border-trim bg-trim/15 text-trim"
                      : "border-white/10 text-ink-dim hover:border-white/30",
                  )}
                >
                  <span aria-hidden>{b.emoji}</span>
                  {b.name}
                </button>
              ))}
            </div>

            <div className="mt-4 grid gap-2">
              <Toggle
                label="Fairness-assisted bottle"
                description="Nudges the bottle away from repeat picks. Turn off for pure physics."
                checked={settings.bottleFairnessAssist}
                onChange={(v) => updateSettings({ bottleFairnessAssist: v })}
              />
              <Toggle
                label="Allow self-selection"
                description="Lets the bottle point back at the spinner."
                checked={settings.allowSelfSelection}
                onChange={(v) => updateSettings({ allowSelfSelection: v })}
              />
            </div>
          </Panel>
        )}

        <Panel>
          <SectionTitle>Rules</SectionTitle>

          <h3 className="ror-display text-sm text-trim">Categories</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const on = settings.enabledCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    const next = on
                      ? settings.enabledCategories.filter((c) => c !== cat)
                      : [...settings.enabledCategories, cat];
                    if (next.length > 0)
                      updateSettings({ enabledCategories: next });
                  }}
                  className={cn(
                    "ror-tap rounded-pill border px-4 py-2 text-xs font-semibold",
                    on
                      ? "border-neon bg-neon/15 text-neon"
                      : "border-white/10 text-ink-faint hover:border-white/30",
                  )}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <h3 className="ror-display mt-5 text-sm text-trim">Maximum intensity</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {([1, 2, 3, 4] as const).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={settings.maxIntensity === level}
                onClick={() => updateSettings({ maxIntensity: level })}
                className={cn(
                  "ror-tap rounded-pill border px-4 py-2 text-xs font-semibold",
                  settings.maxIntensity === level
                    ? "border-accent bg-accent/15 text-accent-soft"
                    : "border-white/10 text-ink-faint hover:border-white/30",
                )}
              >
                {INTENSITY_LABELS[level]}
              </button>
            ))}
          </div>

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <Toggle
              label="Allow repeat challenges"
              description="Off means each challenge appears once per game where possible."
              checked={settings.allowRepeats}
              onChange={(v) => updateSettings({ allowRepeats: v })}
            />
            <Toggle
              label="Keep score"
              description="Off by default. Skipping never costs points either way."
              checked={settings.scoringEnabled}
              onChange={(v) => updateSettings({ scoringEnabled: v })}
            />
            <Toggle
              label="Unlimited skips"
              description="Anyone can skip anything, any time, with no explanation."
              checked={settings.unlimitedSkips}
              onChange={(v) => updateSettings({ unlimitedSkips: v })}
            />
            <Toggle
              label="Fair play"
              description="Balances turns and avoids back-to-back picks. Turn off for pure random."
              checked={settings.fairnessAssist}
              onChange={(v) => updateSettings({ fairnessAssist: v })}
            />
          </div>
        </Panel>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-trim/20 bg-base/90 backdrop-blur-xl">
        <div className="ror-safe mx-auto flex max-w-5xl items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-ink-faint">
              {canStart
                ? `${activeCount} players ready · ${mode} · ${format}`
                : `Add at least ${MIN_PLAYERS} active players to start.`}
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            disabled={!canStart}
            onClick={start}
            data-testid="start-game"
          >
            Start Game
          </Button>
        </div>
      </div>
    </div>
  );
}

function Choice({
  active,
  onClick,
  title,
  hint,
  detail,
  testId,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
  detail?: string;
  testId?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      data-testid={testId}
      onClick={onClick}
      className={cn(
        "rounded-2xl border p-3 text-left transition-colors",
        active
          ? "border-trim bg-trim/10"
          : "border-white/8 bg-white/[0.02] hover:border-white/25",
      )}
    >
      <span className="block text-sm font-semibold text-ink">{title}</span>
      {hint ? (
        <span className="mt-0.5 block text-[0.7rem] text-ink-faint">{hint}</span>
      ) : null}
      {detail ? (
        <span className="mt-1 block text-[0.68rem] leading-relaxed text-ink-faint">
          {detail}
        </span>
      ) : null}
    </button>
  );
}
