"use client";

import type { AdultIntensityPreset, SafetySettings } from "@/types/game";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/lib/cn";

export const INTENSITY_PRESETS: {
  id: AdultIntensityPreset;
  label: string;
  hint: string;
  packIds: string[];
  maxIntensity: 1 | 2 | 3 | 4;
}[] = [
  {
    id: "flirty",
    label: "Flirty",
    hint: "Playful teasing and compliments.",
    packIds: ["ad-flirty"],
    maxIntensity: 2,
  },
  {
    id: "spicy",
    label: "Spicy",
    hint: "Bolder confessions and suggestive dares.",
    packIds: ["ad-flirty", "ad-spicy"],
    maxIntensity: 3,
  },
  {
    id: "very-spicy",
    label: "Very Spicy",
    hint: "The boldest starter prompts.",
    packIds: ["ad-flirty", "ad-spicy", "ad-very-spicy"],
    maxIntensity: 4,
  },
  {
    id: "custom",
    label: "Custom",
    hint: "Choose the packs and toggles yourself.",
    packIds: [],
    maxIntensity: 4,
  },
];

export function ComfortSettings({
  safety,
  onChange,
}: {
  safety: SafetySettings;
  onChange: (patch: Partial<SafetySettings>) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Toggle
        label="Physical contact prompts"
        description="Hand-holding, shoulder rubs and similar."
        checked={safety.allowPhysicalContact}
        onChange={(v) => onChange({ allowPhysicalContact: v })}
      />
      <Toggle
        label="Romantic or flirty prompts"
        checked={safety.allowRomantic}
        onChange={(v) => onChange({ allowRomantic: v })}
      />
      <Toggle
        label="Personal questions"
        checked={safety.allowPersonalQuestions}
        onChange={(v) => onChange({ allowPersonalQuestions: v })}
      />
      <Toggle
        label="Drinking prompts"
        description="Off by default. Nobody is ever pressured to drink."
        checked={safety.allowDrinking}
        onChange={(v) => onChange({ allowDrinking: v })}
      />
      <Toggle
        label="Pair challenges"
        description="Turn off for solo and whole-group rounds only."
        checked={safety.allowPairChallenges}
        onChange={(v) => onChange({ allowPairChallenges: v })}
      />
      <Toggle
        label="Couples-only pairings"
        description="Only pairs players who have opted into being paired."
        checked={safety.couplesOnlyPairings}
        onChange={(v) => onChange({ couplesOnlyPairings: v })}
      />
      <Toggle
        label="Random pairings"
        description="Off keeps pairings closer to turn order."
        checked={safety.randomPairings}
        onChange={(v) => onChange({ randomPairings: v })}
      />
      <Toggle
        label="Allow my own adult prompts"
        description="Includes custom adult packs you have created on this device."
        checked={safety.allowUserCreatedAdultPrompts}
        onChange={(v) => onChange({ allowUserCreatedAdultPrompts: v })}
      />
    </div>
  );
}

export function IntensityPresetPicker({
  value,
  onChange,
}: {
  value: AdultIntensityPreset;
  onChange: (preset: (typeof INTENSITY_PRESETS)[number]) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-4">
      {INTENSITY_PRESETS.map((preset) => (
        <button
          key={preset.id}
          type="button"
          aria-pressed={value === preset.id}
          data-testid={`intensity-${preset.id}`}
          onClick={() => onChange(preset)}
          className={cn(
            "rounded-2xl border p-3 text-left transition-colors",
            value === preset.id
              ? "border-accent bg-accent/10"
              : "border-white/8 bg-white/[0.02] hover:border-white/25",
          )}
        >
          <span className="ror-display block text-sm text-ink">
            {preset.label}
          </span>
          <span className="mt-1 block text-[0.68rem] leading-relaxed text-ink-faint">
            {preset.hint}
          </span>
        </button>
      ))}
    </div>
  );
}
