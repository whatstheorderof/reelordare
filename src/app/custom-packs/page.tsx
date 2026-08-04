"use client";

import { useRef, useState } from "react";
import type {
  Challenge,
  ChallengeCategory,
  ChallengePack,
  Intensity,
  ParticipantType,
} from "@/types/challenge";
import { CATEGORY_LABELS, CHALLENGE_DEFAULTS, INTENSITY_LABELS } from "@/types/challenge";
import { PageHeader } from "@/components/layout/PageHeader";
import { Panel, SectionTitle } from "@/components/ui/Panel";
import { Button } from "@/components/ui/Button";
import { Toggle } from "@/components/ui/Toggle";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { useSettingsStore } from "@/store/settings-store";
import { challengePackSchema, issuesFrom, type ValidationIssue } from "@/lib/validation/schemas";
import { downloadPack, parsePackJson, slugify } from "@/lib/validation/pack-io";
import { generateId } from "@/lib/game/seeded-random";
import { STORAGE_KEYS, readSession } from "@/lib/storage/local";
import { cn } from "@/lib/cn";

const PARTICIPANTS: ParticipantType[] = ["solo", "pair", "team", "everyone"];

function emptyPack(): ChallengePack {
  return {
    id: `custom-${generateId("p").slice(2, 8)}`,
    title: "My Pack",
    description: "",
    audience: "standard",
    icon: "⭐",
    isCustom: true,
    minimumPlayers: 2,
    maximumPlayers: 8,
    challenges: [],
  };
}

export default function CustomPacksPage() {
  const packs = useSettingsStore((s) => s.customPacks);
  const upsertPack = useSettingsStore((s) => s.upsertPack);
  const deletePack = useSettingsStore((s) => s.deletePack);

  const [draft, setDraft] = useState<ChallengePack | null>(null);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const adultUnlocked = readSession(STORAGE_KEYS.adultConfirmed) === "1";

  const patch = (p: Partial<ChallengePack>) =>
    setDraft((d) => (d ? { ...d, ...p } : d));

  const addChallenge = () => {
    if (!draft) return;
    const challenge: Challenge = {
      ...CHALLENGE_DEFAULTS,
      id: `${draft.id}-${draft.challenges.length + 1}`,
      text: "",
      category: draft.audience === "adult" ? "after-dark" : "truth",
      audience: draft.audience,
    };
    patch({ challenges: [...draft.challenges, challenge] });
  };

  const updateChallenge = (index: number, p: Partial<Challenge>) => {
    if (!draft) return;
    const challenges = draft.challenges.map((c, i) =>
      i === index ? { ...c, ...p } : c,
    );
    patch({ challenges });
  };

  const save = () => {
    if (!draft) return;
    const candidate = {
      ...draft,
      id: slugify(draft.id || draft.title),
      challenges: draft.challenges.filter((c) => c.text.trim().length > 0),
    };
    const parsed = challengePackSchema.safeParse(candidate);
    if (!parsed.success) {
      setIssues(issuesFrom(parsed.error));
      setNotice(null);
      return;
    }
    upsertPack(parsed.data as ChallengePack);
    setIssues([]);
    setNotice(`Saved “${candidate.title}”.`);
    setDraft(null);
  };

  const importFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onerror = () =>
      setIssues([{ path: "file", message: "That file could not be read." }]);
    reader.onload = () => {
      const result = parsePackJson(String(reader.result ?? ""));
      if (!result.ok) {
        setIssues(result.issues);
        setNotice(null);
        return;
      }
      if (result.pack.audience === "adult" && !adultUnlocked) {
        setIssues([
          {
            path: "audience",
            message:
              "That is an adult pack. Enter After Dark and confirm you are 18 or over before importing it.",
          },
        ]);
        return;
      }
      setDraft(result.pack);
      setIssues([]);
      setNotice("Pack loaded. Review it, then save.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-dvh pb-16">
      <PageHeader
        title="Custom Packs"
        subtitle="Stored on this device only. Nothing is uploaded."
        backHref="/"
        backLabel="Home"
      />

      <div className="ror-safe mx-auto mt-5 grid max-w-3xl gap-4">
        {issues.length > 0 ? (
          <ErrorNotice
            message="This pack is not valid yet."
            hint={issues
              .slice(0, 5)
              .map((i) => `${i.path ? `${i.path}: ` : ""}${i.message}`)
              .join(" · ")}
            onDismiss={() => setIssues([])}
          />
        ) : null}

        {notice ? (
          <div className="rounded-2xl border border-success/40 bg-success/10 p-3 text-sm text-ink">
            {notice}
          </div>
        ) : null}

        <Panel>
          <SectionTitle hint="Your packs sit alongside the built-in ones in setup.">
            Your packs
          </SectionTitle>

          {packs.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 p-5 text-center text-sm text-ink-faint">
              You have not made any packs yet.
            </p>
          ) : (
            <ul className="grid gap-2">
              {packs.map((pack) => (
                <li
                  key={pack.id}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-3"
                >
                  <span aria-hidden className="text-2xl">
                    {pack.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-ink">
                      {pack.title}
                      {pack.audience === "adult" ? (
                        <span className="ml-2 rounded-pill bg-accent/20 px-2 py-0.5 text-[0.55rem] uppercase tracking-widest text-accent-soft">
                          18+
                        </span>
                      ) : null}
                    </span>
                    <span className="block text-xs text-ink-faint">
                      {pack.challenges.length} challenges
                    </span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => setDraft(pack)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => downloadPack(pack)}
                  >
                    Export
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deletePack(pack.id)}
                    aria-label={`Delete ${pack.title}`}
                  >
                    ✕
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="gold" onClick={() => setDraft(emptyPack())}>
              New pack
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              Import JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only-live"
              onChange={(e) => importFile(e.target.files?.[0])}
            />
          </div>
        </Panel>

        {draft ? (
          <Panel>
            <SectionTitle>Editing “{draft.title}”</SectionTitle>

            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Title">
                <input
                  value={draft.title}
                  maxLength={60}
                  onChange={(e) => patch({ title: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Icon (emoji)">
                <input
                  value={draft.icon}
                  maxLength={4}
                  onChange={(e) => patch({ icon: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <input
                  value={draft.description}
                  maxLength={200}
                  onChange={(e) => patch({ description: e.target.value })}
                  className={inputClass}
                />
              </Field>
              <Field label="Minimum players">
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={draft.minimumPlayers}
                  onChange={(e) =>
                    patch({ minimumPlayers: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </Field>
              <Field label="Maximum players">
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={draft.maximumPlayers}
                  onChange={(e) =>
                    patch({ maximumPlayers: Number(e.target.value) })
                  }
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Toggle
                label="Adult pack (18+)"
                description={
                  adultUnlocked
                    ? "Adult packs are only ever available inside After Dark."
                    : "Enter After Dark and confirm you are 18 or over to enable this."
                }
                disabled={!adultUnlocked}
                checked={draft.audience === "adult"}
                onChange={(v) =>
                  patch({
                    audience: v ? "adult" : "standard",
                    challenges: draft.challenges.map((c) => ({
                      ...c,
                      audience: v ? "adult" : "standard",
                      category: v
                        ? "after-dark"
                        : c.category === "after-dark"
                          ? "truth"
                          : c.category,
                    })),
                  })
                }
              />
            </div>

            <h3 className="ror-display mt-6 text-sm text-trim">Challenges</h3>
            <ul className="mt-2 grid gap-3">
              {draft.challenges.map((challenge, index) => (
                <li
                  key={index}
                  className="rounded-2xl border border-white/8 bg-white/[0.02] p-3"
                >
                  <textarea
                    value={challenge.text}
                    rows={2}
                    placeholder="Use {p1} and {p2} for player names…"
                    onChange={(e) =>
                      updateChallenge(index, { text: e.target.value })
                    }
                    className={cn(inputClass, "resize-y")}
                  />

                  <div className="mt-2 flex flex-wrap gap-2">
                    <select
                      value={challenge.category}
                      aria-label="Category"
                      onChange={(e) =>
                        updateChallenge(index, {
                          category: e.target.value as ChallengeCategory,
                        })
                      }
                      className={selectClass}
                    >
                      {(Object.keys(CATEGORY_LABELS) as ChallengeCategory[])
                        .filter((c) =>
                          draft.audience === "adult"
                            ? true
                            : c !== "after-dark",
                        )
                        .map((c) => (
                          <option key={c} value={c}>
                            {CATEGORY_LABELS[c]}
                          </option>
                        ))}
                    </select>

                    <select
                      value={challenge.participantType}
                      aria-label="Participants"
                      onChange={(e) =>
                        updateChallenge(index, {
                          participantType: e.target.value as ParticipantType,
                        })
                      }
                      className={selectClass}
                    >
                      {PARTICIPANTS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>

                    <select
                      value={challenge.intensity}
                      aria-label="Intensity"
                      onChange={(e) =>
                        updateChallenge(index, {
                          intensity: Number(e.target.value) as Intensity,
                        })
                      }
                      className={selectClass}
                    >
                      {([1, 2, 3, 4] as const).map((i) => (
                        <option key={i} value={i}>
                          {INTENSITY_LABELS[i]}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      min={0}
                      max={600}
                      value={challenge.durationSeconds ?? ""}
                      placeholder="Timer (s)"
                      aria-label="Timer in seconds"
                      onChange={(e) =>
                        updateChallenge(index, {
                          durationSeconds: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                      className={cn(selectClass, "w-28")}
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <Flag
                      label="Contact"
                      on={challenge.requiresPhysicalContact}
                      onClick={() =>
                        updateChallenge(index, {
                          requiresPhysicalContact:
                            !challenge.requiresPhysicalContact,
                        })
                      }
                    />
                    <Flag
                      label="Romantic"
                      on={challenge.requiresRomanticInteraction}
                      onClick={() =>
                        updateChallenge(index, {
                          requiresRomanticInteraction:
                            !challenge.requiresRomanticInteraction,
                        })
                      }
                    />
                    <Flag
                      label="Personal"
                      on={challenge.tags.includes("personal")}
                      onClick={() =>
                        updateChallenge(index, {
                          tags: challenge.tags.includes("personal")
                            ? challenge.tags.filter((t) => t !== "personal")
                            : [...challenge.tags, "personal"],
                        })
                      }
                    />
                    <Flag
                      label="Enabled"
                      on={challenge.allowsSkip}
                      onClick={() =>
                        updateChallenge(index, {
                          allowsSkip: !challenge.allowsSkip,
                        })
                      }
                    />

                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          challenges: [
                            ...draft.challenges,
                            {
                              ...challenge,
                              id: `${draft.id}-${draft.challenges.length + 1}`,
                            },
                          ],
                        })
                      }
                      className="ml-auto rounded-pill border border-white/10 px-3 py-1.5 text-ink-faint hover:text-ink"
                    >
                      Duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          challenges: draft.challenges.filter(
                            (_, i) => i !== index,
                          ),
                        })
                      }
                      className="rounded-pill border border-danger/30 px-3 py-1.5 text-danger hover:bg-danger/10"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="secondary" onClick={addChallenge}>
                Add challenge
              </Button>
              <Button variant="primary" onClick={save}>
                Validate &amp; save
              </Button>
              <Button variant="ghost" onClick={() => setDraft(null)}>
                Cancel
              </Button>
            </div>
          </Panel>
        ) : null}

        <p className="text-center text-[0.7rem] leading-relaxed text-ink-faint">
          Custom packs stay on this device. Nothing is uploaded or shared.
        </p>
      </div>
    </div>
  );
}

const inputClass =
  "ror-tap w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-trim/60";

const selectClass =
  "ror-tap rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-ink outline-none focus:border-trim/60";

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1 block text-xs uppercase tracking-[0.14em] text-ink-faint">
        {label}
      </span>
      {children}
    </label>
  );
}

function Flag({
  label,
  on,
  onClick,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "rounded-pill border px-3 py-1.5",
        on
          ? "border-neon bg-neon/15 text-neon"
          : "border-white/10 text-ink-faint hover:border-white/30",
      )}
    >
      {label}
    </button>
  );
}
