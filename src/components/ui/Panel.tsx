import { cn } from "@/lib/cn";

export function Panel({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      // `min-w-0` stops a panel's contents from widening its grid/flex track,
      // which would push the whole page past the viewport on small screens.
      className={cn("ror-panel min-w-0 rounded-card p-5 sm:p-6", className)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  hint,
}: {
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="ror-display text-lg text-trim sm:text-xl">{children}</h2>
      {hint ? <p className="mt-1 text-sm text-ink-faint">{hint}</p> : null}
    </div>
  );
}
