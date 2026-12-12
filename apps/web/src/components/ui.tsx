import type { Tier } from "@talisman-vault/shared";
import type { ReactNode } from "react";

export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cx("rounded-xl bg-white shadow-xs ring-1 ring-zinc-200/80", className)}>
      {children}
    </section>
  );
}

export function CardHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-100 px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
      </div>
      {actions}
    </header>
  );
}

export function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="px-4 py-3.5">
      <p className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-zinc-900 tabular-nums">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-zinc-400">{hint}</p>}
    </Card>
  );
}

export const TIER_STYLES: Record<Tier, { badge: string; cell: string; bar: string }> = {
  S: { badge: "bg-amber-400 text-amber-950", cell: "bg-amber-400", bar: "bg-amber-400" },
  A: { badge: "bg-violet-500 text-white", cell: "bg-violet-500", bar: "bg-violet-500" },
  B: { badge: "bg-sky-500 text-white", cell: "bg-sky-500", bar: "bg-sky-500" },
  C: { badge: "bg-zinc-300 text-zinc-700", cell: "bg-zinc-300", bar: "bg-zinc-300" },
};

export function TierBadge({ tier, size = "md" }: { tier: Tier; size?: "sm" | "md" | "lg" }) {
  const sizes = { sm: "size-5 text-[11px]", md: "size-6 text-xs", lg: "size-9 text-base" };
  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-md font-bold",
        sizes[size],
        TIER_STYLES[tier].badge,
      )}
    >
      {tier}
    </span>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg bg-zinc-100 p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          onClick={() => onChange(option.value)}
          className={cx(
            "rounded-md px-3 py-1 text-xs font-medium transition-colors",
            option.value === value
              ? "bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200"
              : "text-zinc-500 hover:text-zinc-800",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
        className ?? "bg-zinc-100 text-zinc-600",
      )}
    >
      {children}
    </span>
  );
}
