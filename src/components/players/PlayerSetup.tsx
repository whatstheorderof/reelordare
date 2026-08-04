"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Player } from "@/types/player";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PlayerToken } from "./PlayerToken";
import { PlayerEditor } from "./PlayerEditor";
import { MAX_PLAYERS, MIN_PLAYERS, useGameStore } from "@/store/game-store";
import { useSettingsStore } from "@/store/settings-store";
import { generateId } from "@/lib/game/seeded-random";
import { cn } from "@/lib/cn";

export function PlayerSetup() {
  const players = useGameStore((s) => s.players);
  const addPlayer = useGameStore((s) => s.addPlayer);
  const reorderPlayers = useGameStore((s) => s.reorderPlayers);
  const togglePlayerActive = useGameStore((s) => s.togglePlayerActive);
  const setPlayers = useGameStore((s) => s.setPlayers);
  const error = useGameStore((s) => s.error);
  const clearError = useGameStore((s) => s.clearError);

  const savedGroups = useSettingsStore((s) => s.savedGroups);
  const saveGroup = useSettingsStore((s) => s.saveGroup);
  const deleteGroup = useSettingsStore((s) => s.deleteGroup);

  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState<Player | null>(null);
  const [groupName, setGroupName] = useState("");

  const activeCount = players.filter((p) => p.isActive).length;
  const editingPlayer = editing
    ? players.find((p) => p.id === editing.id) ?? null
    : null;

  const submit = () => {
    const player = addPlayer(draft);
    if (player) setDraft("");
  };

  return (
    <section aria-labelledby="players-heading">
      <div className="flex items-baseline justify-between">
        <h2 id="players-heading" className="ror-display text-lg text-trim">
          Players
        </h2>
        <span
          className={cn(
            "text-xs tabular-nums",
            activeCount < MIN_PLAYERS ? "text-warn" : "text-ink-faint",
          )}
        >
          {activeCount} active / {players.length} added · max {MAX_PLAYERS}
        </span>
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a player…"
          maxLength={18}
          aria-label="Player name"
          data-testid="player-name-input"
          disabled={players.length >= MAX_PLAYERS}
          className="ror-tap min-w-0 flex-1 rounded-pill border border-white/10 bg-black/40 px-4 py-3 text-base text-ink outline-none placeholder:text-ink-faint focus:border-trim/60 disabled:opacity-40"
        />
        <Button
          type="submit"
          variant="gold"
          data-testid="add-player"
          disabled={players.length >= MAX_PLAYERS || !draft.trim()}
        >
          Add
        </Button>
      </form>

      {error ? (
        <ErrorNotice
          className="mt-3"
          message={error.message}
          hint={error.hint}
          onDismiss={clearError}
        />
      ) : null}

      {players.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-ink-faint">
          Add at least {MIN_PLAYERS} players to start. Everyone shares one screen.
        </p>
      ) : (
        <ul
          className="mt-4 grid gap-2"
          data-testid="player-list"
          aria-label="Player list"
        >
          <AnimatePresence initial={false}>
            {players.map((player, index) => (
              <motion.li
                key={player.id}
                layout
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/[0.03] p-2 pr-3"
              >
                <PlayerToken player={player} size="sm" />

                <button
                  type="button"
                  onClick={() => setEditing(player)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-sm font-semibold text-ink">
                    {player.name}
                  </span>
                  <span className="block text-[0.68rem] text-ink-faint">
                    {player.isActive ? "Playing" : "Sitting out"}
                    {player.exclusions.length > 0
                      ? ` · ${player.exclusions.length} pairing rule${player.exclusions.length > 1 ? "s" : ""}`
                      : ""}
                  </span>
                </button>

                <div className="flex items-center gap-1">
                  <IconBtn
                    label={`Move ${player.name} up`}
                    disabled={index === 0}
                    onClick={() => reorderPlayers(index, index - 1)}
                  >
                    ↑
                  </IconBtn>
                  <IconBtn
                    label={`Move ${player.name} down`}
                    disabled={index === players.length - 1}
                    onClick={() => reorderPlayers(index, index + 1)}
                  >
                    ↓
                  </IconBtn>
                  <IconBtn
                    label={
                      player.isActive
                        ? `Sit ${player.name} out`
                        : `Bring ${player.name} back in`
                    }
                    onClick={() => togglePlayerActive(player.id)}
                  >
                    {player.isActive ? "⏸" : "▶"}
                  </IconBtn>
                  <IconBtn
                    label={`Edit ${player.name}`}
                    onClick={() => setEditing(player)}
                  >
                    ⚙
                  </IconBtn>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}

      {players.length > 0 ? (
        <div className="mt-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <h3 className="ror-display text-sm text-trim">Group preview</h3>
          <div className="ror-scroll-x mt-3 flex gap-3">
            {players.map((p) => (
              <div key={p.id} className="shrink-0">
                <PlayerToken player={p} size="md" showName />
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Save this group as…"
              aria-label="Saved group name"
              className="ror-tap min-w-0 flex-1 rounded-pill border border-white/10 bg-black/40 px-4 py-2 text-sm text-ink outline-none placeholder:text-ink-faint focus:border-trim/60"
            />
            <Button
              size="sm"
              disabled={!groupName.trim()}
              onClick={() => {
                saveGroup({
                  id: generateId("g"),
                  name: groupName.trim(),
                  savedAt: Date.now(),
                  players,
                });
                setGroupName("");
              }}
            >
              Save group
            </Button>
          </div>
        </div>
      ) : null}

      {savedGroups.length > 0 ? (
        <div className="mt-4">
          <h3 className="ror-display text-sm text-trim">Saved groups</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {savedGroups.map((g) => (
              <span
                key={g.id}
                className="flex items-center gap-1 rounded-pill border border-white/10 bg-white/[0.03] py-1 pl-3 pr-1 text-xs"
              >
                <button
                  type="button"
                  onClick={() => setPlayers(g.players)}
                  className="py-1 text-ink-dim hover:text-ink"
                >
                  {g.name} · {g.players.length}
                </button>
                <button
                  type="button"
                  aria-label={`Delete saved group ${g.name}`}
                  onClick={() => deleteGroup(g.id)}
                  className="ror-tap grid h-7 w-7 place-items-center rounded-full text-ink-faint hover:text-danger"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {editingPlayer ? (
        <PlayerEditor
          player={editingPlayer}
          others={players.filter((p) => p.id !== editingPlayer.id)}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </section>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="ror-tap grid h-10 w-10 place-items-center rounded-full text-sm text-ink-faint transition-colors hover:bg-white/5 hover:text-ink disabled:opacity-25"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
