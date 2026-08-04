"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Lightweight confetti for rare results. In reduced-motion mode it is replaced
 * with a single static highlight rather than moving particles.
 */
export function ConfettiLayer({ trigger }: { trigger: number }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (trigger === 0) return;
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), reduced ? 900 : 2400);
    return () => window.clearTimeout(id);
  }, [trigger, reduced]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 1.5 + Math.random() * 1.1,
        rotate: Math.random() * 360,
        size: 6 + Math.random() * 8,
        colour: [
          "rgb(var(--ror-trim))",
          "rgb(var(--ror-accent))",
          "rgb(var(--ror-neon))",
          "rgb(var(--ror-neon-2))",
        ][i % 4],
      })),
    [trigger],
  );

  if (!visible) return null;

  if (reduced) {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-40 grid place-items-center"
      >
        <span className="rounded-pill border border-trim bg-trim/20 px-6 py-2 text-sm uppercase tracking-[0.24em] text-trim">
          Special result
        </span>
      </div>
    );
  }

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-[-8%] block"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.5,
            backgroundColor: p.colour,
            transform: `rotate(${p.rotate}deg)`,
            animation: `ror-fall ${p.duration}s cubic-bezier(0.3,0.7,0.5,1) ${p.delay}s forwards`,
          }}
        />
      ))}
      <style jsx global>{`
        @keyframes ror-fall {
          to {
            transform: translateY(115vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}
