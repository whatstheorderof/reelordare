"use client";

import { useRef, useState } from "react";
import type { Player } from "@/types/player";
import { AVATAR_EMOJI, PLAYER_COLOURS, initialsFor } from "@/types/player";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { PlayerToken } from "./PlayerToken";
import { useGameStore } from "@/store/game-store";
import { cn } from "@/lib/cn";

const MAX_AVATAR_BYTES = 400_000;

export function PlayerEditor({
  player,
  others,
  onClose,
}: {
  player: Player;
  others: Player[];
  onClose: () => void;
}) {
  const updatePlayer = useGameStore((s) => s.updatePlayer);
  const updatePreferences = useGameStore((s) => s.updatePreferences);
  const toggleExclusion = useGameStore((s) => s.toggleExclusion);
  const removePlayer = useGameStore((s) => s.removePlayer);
  const players = useGameStore((s) => s.players);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const rename = (name: string) => {
    const clash = players.some(
      (p) => p.id !== player.id && p.name.toLowerCase() === name.trim().toLowerCase(),
    );
    if (clash) return;
    updatePlayer(player.id, {
      name,
      avatarValue:
        player.avatarType === "initials" ? initialsFor(name) : player.avatarValue,
    });
  };

  const onUpload = (file: File | undefined) => {
    setUploadError(null);
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("That file is not an image. Choose a JPG, PNG or WebP.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setUploadError("That image is too large. Pick one under 400 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () =>
      setUploadError("That image could not be read. Try a different file.");
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        setUploadError("That image could not be read. Try a different file.");
        return;
      }
      updatePlayer(player.id, { avatarType: "uploaded", avatarValue: result });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Edit ${player.name}`}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
    >
      <div className="ror-panel max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-card p-5 sm:rounded-card">
        <div className="flex items-center gap-4">
          <PlayerToken player={player} size="lg" />
          <div className="min-w-0 flex-1">
            <label className="block text-xs uppercase tracking-[0.16em] text-ink-faint">
              Name
              <input
                value={player.name}
                maxLength={18}
                onChange={(e) => rename(e.target.value)}
                className="ror-tap mt-1 w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-base normal-case tracking-normal text-ink outline-none focus:border-trim/60"
              />
            </label>
          </div>
        </div>

        <Section title="Avatar">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                updatePlayer(player.id, {
                  avatarType: "initials",
                  avatarValue: initialsFor(player.name),
                })
              }
              className={cn(
                "ror-tap rounded-xl border px-3 py-2 text-xs font-semibold",
                player.avatarType === "initials"
                  ? "border-trim bg-trim/15 text-trim"
                  : "border-white/10 text-ink-dim",
              )}
            >
              Initials
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={cn(
                "ror-tap rounded-xl border px-3 py-2 text-xs font-semibold",
                player.avatarType === "uploaded"
                  ? "border-trim bg-trim/15 text-trim"
                  : "border-white/10 text-ink-dim",
              )}
            >
              Upload photo
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only-live"
              onChange={(e) => onUpload(e.target.files?.[0])}
            />
          </div>

          {uploadError ? (
            <p className="mt-2 text-xs text-danger">{uploadError}</p>
          ) : null}

          <div className="mt-3 grid grid-cols-8 gap-1.5">
            {AVATAR_EMOJI.map((emoji) => (
              <button
                key={emoji}
                type="button"
                aria-label={`Use ${emoji} as avatar`}
                onClick={() =>
                  updatePlayer(player.id, {
                    avatarType: "emoji",
                    avatarValue: emoji,
                  })
                }
                className={cn(
                  "grid aspect-square place-items-center rounded-lg border text-lg",
                  player.avatarType === "emoji" && player.avatarValue === emoji
                    ? "border-trim bg-trim/15"
                    : "border-white/5 hover:border-white/20",
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Colour">
          <div className="flex flex-wrap gap-2">
            {PLAYER_COLOURS.map((colour) => {
              const taken = others.some((p) => p.colour === colour);
              return (
                <button
                  key={colour}
                  type="button"
                  disabled={taken && player.colour !== colour}
                  aria-label={`Colour ${colour}${taken ? " (taken)" : ""}`}
                  onClick={() => updatePlayer(player.id, { colour })}
                  className={cn(
                    "ror-tap h-10 w-10 rounded-full border-2 transition-transform",
                    player.colour === colour
                      ? "scale-110 border-ink"
                      : "border-transparent",
                    taken && player.colour !== colour && "cursor-not-allowed opacity-25",
                  )}
                  style={{ backgroundColor: colour }}
                >
                  {player.colour === colour ? (
                    <span aria-hidden className="text-black">
                      ✓
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </Section>

        <Section
          title="Comfort settings"
          hint="These apply to this player only and always take priority over the host's settings."
        >
          <div className="grid gap-2">
            <Toggle
              label="Physical contact challenges"
              checked={player.preferences.physicalContactAllowed}
              onChange={(v) =>
                updatePreferences(player.id, { physicalContactAllowed: v })
              }
            />
            <Toggle
              label="Romantic or flirty challenges"
              checked={player.preferences.romanticChallengesAllowed}
              onChange={(v) =>
                updatePreferences(player.id, { romanticChallengesAllowed: v })
              }
            />
            <Toggle
              label="Personal questions"
              checked={player.preferences.personalQuestionsAllowed}
              onChange={(v) =>
                updatePreferences(player.id, { personalQuestionsAllowed: v })
              }
            />
            <Toggle
              label="Drinking prompts"
              checked={player.preferences.drinkingPromptsAllowed}
              onChange={(v) =>
                updatePreferences(player.id, { drinkingPromptsAllowed: v })
              }
            />
            <Toggle
              label="Can be paired with anyone"
              description="Turn off to only be paired when couples-only pairing is enabled."
              checked={player.preferences.canBePairedWithAnyone}
              onChange={(v) =>
                updatePreferences(player.id, { canBePairedWithAnyone: v })
              }
            />
          </div>
        </Section>

        {others.length > 0 ? (
          <Section
            title="Never pair with"
            hint="Selected players will not be chosen as a partner for this player."
          >
            <div className="flex flex-wrap gap-2">
              {others.map((o) => {
                const excluded = player.exclusions.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    aria-pressed={excluded}
                    onClick={() => toggleExclusion(player.id, o.id)}
                    className={cn(
                      "ror-tap rounded-pill border px-3 py-2 text-xs font-semibold",
                      excluded
                        ? "border-danger bg-danger/15 text-danger"
                        : "border-white/10 text-ink-dim hover:border-white/30",
                    )}
                  >
                    {excluded ? "🚫 " : ""}
                    {o.name}
                  </button>
                );
              })}
            </div>
          </Section>
        ) : null}

        <div className="mt-6 flex gap-3">
          <Button variant="primary" fullWidth onClick={onClose}>
            Done
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              removePlayer(player.id);
              onClose();
            }}
          >
            Remove
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6">
      <h3 className="ror-display text-sm text-trim">{title}</h3>
      {hint ? (
        <p className="mb-2 mt-1 text-xs leading-relaxed text-ink-faint">{hint}</p>
      ) : (
        <div className="mb-2" />
      )}
      {children}
    </section>
  );
}
