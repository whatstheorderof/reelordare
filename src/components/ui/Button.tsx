"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { useAudio } from "@/hooks/useAudio";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  /** Suppresses the click sound (e.g. for controls with their own audio). */
  silent?: boolean;
};

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-white border-accent-soft/40 hover:brightness-110 shadow-glow-accent",
  secondary:
    "bg-surface-raised text-ink border-trim/30 hover:border-trim/60 hover:bg-surface-raised/80",
  ghost: "bg-transparent text-ink-dim border-transparent hover:text-ink hover:bg-white/5",
  danger: "bg-danger/90 text-white border-danger hover:brightness-110",
  gold: "bg-trim text-[rgb(var(--ror-reel-ink))] border-trim/60 hover:brightness-110",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-2 text-xs tracking-[0.14em]",
  md: "px-5 py-3 text-sm tracking-[0.16em]",
  lg: "px-7 py-4 text-base tracking-[0.18em]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "secondary",
      size = "md",
      fullWidth,
      silent,
      className,
      onClick,
      children,
      ...rest
    },
    ref,
  ) {
    const { play } = useAudio();

    return (
      <button
        ref={ref}
        className={cn(
          "ror-tap ror-display inline-flex items-center justify-center gap-2 rounded-pill border uppercase",
          "transition-[transform,filter,background-color,border-color] duration-150",
          "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
          VARIANTS[variant],
          SIZES[size],
          fullWidth && "w-full",
          className,
        )}
        onClick={(e) => {
          if (!silent) play("menu-select");
          onClick?.(e);
        }}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
