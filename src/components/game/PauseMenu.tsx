"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { INTENSITY_LABELS, CATEGORY_LABELS } from "@/types/challenge";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { PlayerToken } from "@/components/players/PlayerToken";
import { useGameStore } from "@/store/game-store";
import { useSettingsStore } from "@/store/settings-store";
import { cn } from "@/lib/cn";

export function PauseMenu({ onResume }: { onResume: () => void }) {
  const router = useRouter();
  const players = useGameStore((s) => s.players);
  const settings = useGameStore((s) => s.settings);
  const applySettings = useGameStore((s) => s.applySettings);
  const togglePlayerActive = useGameStore((s) => s.togglePlayerActive);
  const updatePreferences = useGameStore((s) => s.updatePreferences);
  const removePlayer = useGameStore((s) => s.removePlayer);
  const endGame = useGameStore((s) => s.endGame);
  const updateSettings = useSettingsStore((s) => s.update);

  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = players.find((p) => p.id === editingId) ?? null;

  const patch = (p: Partial<typeof settings>) => {
    applySettings(p);
    updateSettings(p);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
      data-testid="pause-menu"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div className="ror-panel max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-card p-5 sm:rounded-card">
        <h2 className="ror-display text-2xl text-trim">Paused</h2>
        <p className="mt-1 text-sm text-ink-faint">
          Nothing happens until you resume. Change anything you need.
        </p>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          className="mt-4"
          data-testid="resume-button"
          onClick={onResume}
        >
          Resume
        </Button>

        <section className="mt-6">
          <h3 className="ror-display text-sm text-trim">Intensity ceiling</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {([1, 2, 3, 4] as const).map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={settings.maxIntensity === level}
                onClick={() => patch({ maxIntensity: level })}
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
        </section>

        <section className="mt-6">
          <h3 className="ror-display text-sm text-trim">Categories</h3>
          <p className="mt-1 text-xs text-ink-faint">
            Switch off anything the room is not enjoying.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(CATEGORY_LABELS) as (keyof typeof CATEGORY_LABELS)[])
              .filter((c) => c !== "after-dark" || settings.enabledCategories.includes(c))
              .map((cat) => {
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
                      if (next.length > 0) patch({ enabledCategories: next });
                    }}
                    className={cn(
                      "ror-tap rounded-pill border px-3 py-2 text-xs font-semibold",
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
        </section>

        <section className="mt-6">
          <h3 className="ror-display text-sm text-trim">Players</h3>
          <ul className="mt-2 space-y-2">
            {players.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2 pr-3"
              >
                <PlayerToken player={p} size="sm" />
                <span className="min-w-0 flex-1 truncate text-sm text-ink">
                  {p.name}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditingId(editingId === p.id ? null : p.id)}
                >
                  {editingId === p.id ? "Close" : "Comfort"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => togglePlayerActive(p.id)}
                >
                  {p.isActive ? "Sit out" : "Rejoin"}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removePlayer(p.id)}
                  aria-label={`Remove ${p.name}`}
                >
                  ✕
                </Button>
              </li>
            ))}
          </ul>

          {editing ? (
            <div className="mt-3 grid gap-2">
              <Toggle
                label="Physical contact"
                checked={editing.preferences.physicalContactAllowed}
                onChange={(v) =>
                  updatePreferences(editing.id, { physicalContactAllowed: v })
                }
              />
              <Toggle
                label="Romantic or flirty"
                checked={editing.preferences.romanticChallengesAllowed}
                onChange={(v) =>
                  updatePreferences(editing.id, { romanticChallengesAllowed: v })
                }
              />
              <Toggle
                label="Personal questions"
                checked={editing.preferences.personalQuestionsAllowed}
                onChange={(v) =>
                  updatePreferences(editing.id, { personalQuestionsAllowed: v })
                }
              />
              <Toggle
                label="Drinking prompts"
                checked={editing.preferences.drinkingPromptsAllowed}
                onChange={(v) =>
                  updatePreferences(editing.id, { drinkingPromptsAllowed: v })
                }
              />
            </div>
          ) : null}
        </section>

        <section className="mt-6 grid gap-2">
          <Toggle
            label="Keep score"
            checked={settings.scoringEnabled}
            onChange={(v) => patch({ scoringEnabled: v })}
          />
          <Toggle
            label="Fair play"
            description="Balances turns across the group."
            checked={settings.fairnessAssist}
            onChange={(v) => patch({ fairnessAssist: v })}
          />
        </section>

        <div className="mt-6 flex gap-3">
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              endGame();
              router.push("/play");
            }}
          >
            End game
          </Button>
        </div>
      </div>
    </div>
  );
}
