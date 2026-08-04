"use client";

import { forwardRef } from "react";
import { bottleCosmetic } from "@/data/cosmetics/bottles";
import { cn } from "@/lib/cn";

/**
 * The spinning object. Points "up" (12 o'clock) at 0°, so a rotation of θ
 * makes the neck point at the seat sitting at θ.
 */
export const Bottle = forwardRef<
  HTMLDivElement,
  {
    cosmeticId: string;
    rotation: number;
    /** Animation duration in ms; 0 means snap instantly. */
    duration: number;
    length: number;
    dimmed?: boolean;
    className?: string;
  }
>(function Bottle(
  { cosmeticId, rotation, duration, length, dimmed, className },
  ref,
) {
  const skin = bottleCosmetic(cosmeticId);
  const width = length * 0.3;

  return (
    <div
      ref={ref}
      data-testid="bottle"
      className={cn("origin-center will-change-transform", className)}
      style={{
        width,
        height: length,
        transform: `rotate(${rotation}deg)`,
        transition:
          duration > 0
            ? `transform ${duration}ms cubic-bezier(0.17, 0.67, 0.16, 1)`
            : undefined,
        opacity: dimmed ? 0.5 : 1,
        filter: "drop-shadow(0 12px 18px rgb(0 0 0 / 0.6))",
      }}
    >
      <svg viewBox="0 0 60 200" className="h-full w-full" aria-hidden>
        <defs>
          <linearGradient id={`ror-body-${skin.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={skin.body} stopOpacity="0.75" />
            <stop offset="34%" stopColor={skin.highlight} stopOpacity="0.9" />
            <stop offset="52%" stopColor={skin.body} />
            <stop offset="100%" stopColor={skin.neck} />
          </linearGradient>
          <linearGradient id={`ror-neck-${skin.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={skin.neck} />
            <stop offset="40%" stopColor={skin.highlight} stopOpacity="0.85" />
            <stop offset="100%" stopColor={skin.neck} />
          </linearGradient>
        </defs>

        {/* Pointing tip */}
        <circle cx="30" cy="12" r="5" fill={skin.highlight} opacity="0.95" />

        {/* Neck */}
        <path
          d="M24 14 h12 v34 q0 8 4 14 h-20 q4 -6 4 -14 z"
          fill={`url(#ror-neck-${skin.id})`}
        />

        {/* Body */}
        <path
          d="M18 62 q-6 12 -6 30 v78 q0 14 12 14 h12 q12 0 12 -14 v-78 q0 -18 -6 -30 z"
          fill={`url(#ror-body-${skin.id})`}
          stroke="rgb(0 0 0 / 0.35)"
          strokeWidth="1.5"
        />

        {/* Label */}
        <rect
          x="18"
          y="106"
          width="24"
          height="40"
          rx="4"
          fill="rgb(255 255 255 / 0.14)"
        />

        {/* Specular highlight */}
        <rect
          x="21"
          y="70"
          width="5"
          height="96"
          rx="2.5"
          fill="rgb(255 255 255 / 0.4)"
        />
      </svg>
    </div>
  );
});
