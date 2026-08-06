"use client";

import { DARK_THEMES, LIGHT_THEMES, type Theme } from "@/data/themes/themes";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, SectionTitle } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { Slider } from "@/components/ui/Slider";
import { useSettingsStore } from "@/store/settings-store";
import { useAudio } from "@/hooks/useAudio";
import { cn } from "@/lib/cn";

function ThemeGroup({
  label,
  themes,
  active,
  onPick,
  className,
}: {
  label: string;
  themes: Theme[];
  active: string;
  onPick: (id: Theme["id"]) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <h3 className="ror-display mb-2 text-xs tracking-[0.2em] text-ink-faint">
        {label}
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            aria-pressed={active === theme.id}
            data-testid={`theme-${theme.id}`}
            onClick={() => onPick(theme.id)}
            className={cn(
              "rounded-2xl border p-3 text-left transition-colors",
              active === theme.id
                ? "border-trim bg-trim/10"
                : "border-veil/8 hover:border-veil/25",
            )}
          >
            <span className="flex gap-1">
              {theme.swatch.map((c) => (
                <span
                  key={c}
                  className="h-5 w-5 rounded-full border border-veil/20"
                  style={{ backgroundColor: c }}
                />
              ))}
            </span>
            <span className="mt-2 block text-sm font-semibold text-ink">
              {theme.name}
            </span>
            <span className="mt-0.5 block text-[0.65rem] leading-relaxed text-ink-faint">
              {theme.blurb}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);
  const setTheme = useSettingsStore((s) => s.setTheme);
  const reset = useSettingsStore((s) => s.resetSettings);
  const { play } = useAudio();

  const audio = settings.audio;
  const patchAudio = (patch: Partial<typeof audio>) =>
    update({ audio: { ...audio, ...patch } });

  return (
    <div className="min-h-dvh pb-16">
      <PageHeader title="Settings" backHref="/" backLabel="Home" />

      <div className="ror-safe mx-auto mt-5 grid max-w-3xl gap-4">
        <Panel>
          <SectionTitle hint="Skins change the cabinet, colours and lighting.">
            Theme
          </SectionTitle>
          <ThemeGroup
            label="Dark"
            themes={DARK_THEMES}
            active={settings.theme}
            onPick={setTheme}
          />
          <ThemeGroup
            label="Light"
            themes={LIGHT_THEMES}
            active={settings.theme}
            onPick={setTheme}
            className="mt-5"
          />
        </Panel>

        <Panel>
          <SectionTitle hint="Sound only starts after you interact with the page.">
            Audio
          </SectionTitle>

          <div className="grid gap-4">
            <Slider
              label="Master volume"
              value={audio.master}
              onChange={(master) => patchAudio({ master })}
              disabled={audio.muted}
            />
            <Slider
              label="Music volume"
              value={audio.music}
              onChange={(music) => patchAudio({ music })}
              disabled={audio.muted}
            />
            <Slider
              label="Effects volume"
              value={audio.effects}
              onChange={(effects) => patchAudio({ effects })}
              disabled={audio.muted}
            />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Toggle
              label="Mute everything"
              checked={audio.muted}
              onChange={(muted) => patchAudio({ muted })}
            />
            <Toggle
              label="Reduced intensity"
              description="Softer, quieter sound design."
              checked={audio.reducedIntensity}
              onChange={(reducedIntensity) => patchAudio({ reducedIntensity })}
            />
          </div>

          <Button
            className="mt-3"
            size="sm"
            variant="ghost"
            onClick={() => play("reel-stop")}
          >
            Test sound
          </Button>
        </Panel>

        <Panel>
          <SectionTitle>Motion and haptics</SectionTitle>
          <div className="grid gap-2">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: "system", label: "Match my device" },
                  { value: true, label: "Reduce motion" },
                  { value: false, label: "Full motion" },
                ] as const
              ).map((option) => (
                <button
                  key={String(option.value)}
                  type="button"
                  aria-pressed={settings.reducedMotion === option.value}
                  onClick={() => update({ reducedMotion: option.value })}
                  className={cn(
                    "ror-tap rounded-pill border px-4 py-2 text-xs font-semibold",
                    settings.reducedMotion === option.value
                      ? "border-neon bg-neon/15 text-neon"
                      : "border-veil/10 text-ink-faint hover:border-veil/30",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <Toggle
              label="Vibration"
              description="Short haptic pulses on the lever and bottle, where supported."
              checked={settings.vibration}
              onChange={(vibration) => update({ vibration })}
            />
          </div>
        </Panel>

        <Panel>
          <SectionTitle>Reels</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {(["auto", 3, 4, 5] as const).map((option) => (
              <button
                key={String(option)}
                type="button"
                aria-pressed={settings.reelCountPreference === option}
                onClick={() => update({ reelCountPreference: option })}
                className={cn(
                  "ror-tap rounded-pill border px-4 py-2 text-xs font-semibold",
                  settings.reelCountPreference === option
                    ? "border-trim bg-trim/15 text-trim"
                    : "border-veil/10 text-ink-faint hover:border-veil/30",
                )}
              >
                {option === "auto" ? "Auto" : `${option} reels`}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-ink-faint">
            Auto uses three reels for solo rounds, four for group rounds and five
            for pairs.
          </p>
        </Panel>

        <Panel>
          <SectionTitle>Reset</SectionTitle>
          <p className="text-sm text-ink-dim">
            Restores every setting to its default. Saved groups and custom packs
            are left alone.
          </p>
          <Button variant="danger" className="mt-3" onClick={reset}>
            Reset settings
          </Button>
        </Panel>

        <p className="text-center text-[0.7rem] leading-relaxed text-ink-faint">
          Reel or Dare is a party game. The casino styling is decorative only —
          there is no betting, wagering, virtual currency or prize of any kind.
        </p>
      </div>
    </div>
  );
}
