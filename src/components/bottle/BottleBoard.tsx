"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Player } from "@/types/player";
import { Bottle } from "./Bottle";
import { PlayerCircle, angleForPlayer, seatAngles } from "./PlayerCircle";
import { SpinButton } from "@/components/reels/SpinButton";
import { useAudio } from "@/hooks/useAudio";
import { motionDuration, useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export const BOTTLE_TIMING = { min: 2500, max: 5000 } as const;

type Phase = "idle" | "spinning" | "creeping";

export type BottleBoardProps = {
  players: Player[];
  /** Decided by the game engine before any animation starts. */
  targetPlayerId: string | null;
  /** Second bottle target for Double Bottle mode. */
  secondTargetPlayerId?: string | null;
  spinning: boolean;
  disabled?: boolean;
  activePlayerId?: string | null;
  selectedIds?: string[];
  eliminatedIds?: string[];
  cosmeticId: string;
  onSpin: () => void;
  onSettled: () => void;
  label?: string;
  testId?: string;
};

export function BottleBoard({
  players,
  targetPlayerId,
  secondTargetPlayerId,
  spinning,
  disabled,
  activePlayerId,
  selectedIds = [],
  eliminatedIds = [],
  cosmeticId,
  onSpin,
  onSettled,
  label = "Spin",
  testId = "bottle-board",
}: BottleBoardProps) {
  const reduced = useReducedMotion();
  const { play, buzz, startBottleSpin } = useAudio();

  const [rotation, setRotation] = useState(0);
  const [rotation2, setRotation2] = useState(0);
  const [duration, setDuration] = useState(0);
  const [duration2, setDuration2] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [radius, setRadius] = useState(150);
  const [strength, setStrength] = useState(0.5);

  const wrapRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const dragRef = useRef<{
    active: boolean;
    lastAngle: number;
    lastTime: number;
    velocity: number;
  }>({ active: false, lastAngle: 0, lastTime: 0, velocity: 0 });

  /* --- responsive circle sizing ------------------------------------- */
  useEffect(() => {
    const measure = () => {
      const el = wrapRef.current;
      if (!el) return;
      const available = Math.min(
        el.clientWidth,
        window.innerHeight * (window.innerWidth < 640 ? 0.52 : 0.62),
      );
      setRadius(Math.max(120, Math.min(300, available / 2)));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  /* --- the spin ------------------------------------------------------ */
  useEffect(() => {
    if (!spinning || !targetPlayerId) return;

    clearTimers();
    const targetAngle = angleForPlayer(players, targetPlayerId);
    const seatGap = players.length > 0 ? 360 / players.length : 90;

    const total = motionDuration(
      BOTTLE_TIMING.min + strength * (BOTTLE_TIMING.max - BOTTLE_TIMING.min),
      reduced,
    );
    const turns = reduced ? 1 : 3 + Math.round(strength * 5);

    setRotation((current) => {
      const delta = ((targetAngle - (current % 360)) + 360) % 360;
      const landing = current + turns * 360 + delta;

      if (reduced) {
        setDuration(total);
        setPhase("spinning");
        const done = window.setTimeout(() => {
          setPhase("idle");
          onSettled();
        }, total + 40);
        timers.current.push(done);
        return landing;
      }

      // Phase one: a near-miss just short of the target, so the bottle looks
      // like it might settle between two people.
      const nearMiss = landing - seatGap * 0.42;
      const mainDuration = total * 0.82;

      setDuration(mainDuration);
      setPhase("spinning");

      const stopWhirr = startBottleSpin(mainDuration);

      const creep = window.setTimeout(() => {
        stopWhirr();
        play("bottle-wobble");
        setPhase("creeping");
        setDuration(total * 0.34);
        setRotation(landing);

        const done = window.setTimeout(
          () => {
            setPhase("idle");
            buzz([12, 30, 12]);
            onSettled();
          },
          total * 0.34 + 80,
        );
        timers.current.push(done);
      }, mainDuration);
      timers.current.push(creep);

      return nearMiss;
    });

    // Second bottle (Double Bottle mode) runs slightly behind the first.
    if (secondTargetPlayerId) {
      const secondAngle = angleForPlayer(players, secondTargetPlayerId);
      setRotation2((current) => {
        const delta = ((secondAngle - (current % 360)) + 360) % 360;
        const landing = current + (turns + 1) * 360 + delta;
        setDuration2(total * (reduced ? 1 : 0.94));
        return landing;
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinning, targetPlayerId, secondTargetPlayerId]);

  /* --- gestures ------------------------------------------------------ */
  const angleFromEvent = (clientX: number, clientY: number): number => {
    const el = wrapRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const startDrag = (clientX: number, clientY: number) => {
    if (disabled || spinning) return;
    dragRef.current = {
      active: true,
      lastAngle: angleFromEvent(clientX, clientY),
      lastTime: performance.now(),
      velocity: 0,
    };
  };

  const moveDrag = (clientX: number, clientY: number) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    const angle = angleFromEvent(clientX, clientY);
    const now = performance.now();
    let delta = angle - drag.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    const dt = Math.max(1, now - drag.lastTime);
    drag.velocity = drag.velocity * 0.72 + (Math.abs(delta) / dt) * 0.28;
    drag.lastAngle = angle;
    drag.lastTime = now;
    // Follow the finger while dragging.
    setDuration(0);
    setRotation((r) => r + delta);
  };

  const endDrag = () => {
    const drag = dragRef.current;
    if (!drag.active) return;
    drag.active = false;
    // deg/ms → 0…1 strength; ~1.2 deg/ms is a firm flick.
    const s = Math.max(0.15, Math.min(1, drag.velocity / 1.2));
    if (drag.velocity < 0.08) return; // a gentle nudge shouldn't spin it
    setStrength(s);
    play("button-press");
    onSpin();
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => moveDrag(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!t || !dragRef.current.active) return;
      e.preventDefault();
      moveDrag(t.clientX, t.clientY);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", endDrag);
    window.addEventListener("touchmove", onTouch, { passive: false });
    window.addEventListener("touchend", endDrag);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", endDrag);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", endDrag);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, spinning]);

  const buttonSpin = () => {
    setStrength(0.45 + Math.random() * 0.35);
    onSpin();
  };

  const activePlayer = players.find((p) => p.id === activePlayerId);

  return (
    <div className="flex w-full flex-col items-center gap-5" data-testid={testId}>
      {activePlayer && !spinning ? (
        <p className="ror-display text-sm tracking-[0.2em] text-neon">
          {activePlayer.name} spins
        </p>
      ) : null}

      <div
        ref={wrapRef}
        className={cn(
          "relative w-full max-w-[min(92vw,640px)] touch-none select-none",
          !disabled && !spinning && "cursor-grab active:cursor-grabbing",
        )}
        onMouseDown={(e) => startDrag(e.clientX, e.clientY)}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) startDrag(t.clientX, t.clientY);
        }}
      >
        <PlayerCircle
          players={players}
          radius={radius}
          activeId={activePlayerId}
          selectedIds={selectedIds}
          eliminatedIds={eliminatedIds}
        >
          <div className="relative grid place-items-center">
            <div className={cn(secondTargetPlayerId && "-translate-x-6")}>
              <Bottle
                cosmeticId={cosmeticId}
                rotation={rotation}
                duration={duration}
                length={radius * (secondTargetPlayerId ? 0.7 : 0.86)}
                dimmed={disabled}
              />
            </div>

            {secondTargetPlayerId ? (
              <div className="absolute translate-x-6">
                <Bottle
                  cosmeticId={cosmeticId}
                  rotation={rotation2}
                  duration={duration2}
                  length={radius * 0.7}
                  dimmed={disabled}
                  className="opacity-90"
                />
              </div>
            ) : null}

            {/* Pointer indicator confirming the final direction. */}
            {phase === "idle" && selectedIds.length > 0 ? (
              <PointerRay
                angle={
                  targetPlayerId ? angleForPlayer(players, targetPlayerId) : 0
                }
                radius={radius}
              />
            ) : null}
          </div>
        </PlayerCircle>

        {/* Seat guide ticks so the target is unambiguous. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {seatAngles(players.length).map((angle, i) => {
            const rad = ((angle - 90) * Math.PI) / 180;
            return (
              <span
                key={i}
                className="absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-trim/30"
                style={{
                  left: radius + Math.cos(rad) * radius * 0.58,
                  top: radius + Math.sin(rad) * radius * 0.58,
                }}
              />
            );
          })}
        </div>
      </div>

      <SpinButton
        onSpin={buttonSpin}
        disabled={disabled}
        spinning={spinning}
        reduced={reduced}
        label={label}
        testId="bottle-spin-button"
      />
      <p className="text-center text-[0.65rem] uppercase tracking-[0.18em] text-ink-faint">
        Swipe the bottle or press space
      </p>
    </div>
  );
}

function PointerRay({ angle, radius }: { angle: number; radius: number }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-1/2 origin-top"
      style={{
        height: radius * 0.8,
        width: 2,
        transform: `translate(-50%, 0) rotate(${angle + 180}deg)`,
        transformOrigin: "top center",
        background:
          "linear-gradient(180deg, rgb(var(--ror-trim) / 0.9), transparent)",
      }}
    />
  );
}
