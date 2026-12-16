import { parseDecorationPattern } from "@talisman-vault/shared";
import { useLocale } from "../i18n/locale";
import { cx } from "./ui";

/**
 * Renders a decoration slot pattern such as "[W111]" or "[21]" as layered slot icons.
 * Each slot combines a size icon with a weapon/armor type icon; the artwork and layering
 * live in the `.deco-slot` rules of `index.css`.
 */
export function SlotBadge({ pattern, className }: { pattern: string; className?: string }) {
  const { m } = useLocale();
  const tokens = parseDecorationPattern(pattern);
  if (tokens.length === 0) {
    return <span className="font-mono text-xs text-zinc-400">{pattern}</span>;
  }
  return (
    <span className={cx("inline-flex items-center gap-1 text-sm", className)} title={pattern}>
      {tokens.map((token, index) => {
        const isWeapon = token.startsWith("W");
        const size = Number(isWeapon ? token.slice(1) : token);
        const kind = isWeapon ? "weapon" : "armor";
        return (
          <span
            key={index}
            role="img"
            aria-label={m.decorationSlots[kind](size)}
            className="deco-slot"
            data-kind={kind}
            data-size={size}
          >
            <span className="deco-slot-front" />
          </span>
        );
      })}
    </span>
  );
}

/**
 * A list of decoration slot patterns, each framed in its own chip so neighboring
 * combinations stay distinct. The chip matches `PoolChip` so the two sit well together.
 */
export function SlotComboList({
  patterns,
  layout = "row",
}: {
  patterns: readonly string[];
  /** `row` wraps chips inline (table cells); `column` stacks one combination per line. */
  layout?: "row" | "column";
}) {
  return (
    <ul
      className={cx(
        "flex gap-1.5",
        layout === "column" ? "flex-col items-start" : "flex-wrap items-center",
      )}
    >
      {patterns.map((p) => (
        <li
          key={p}
          className="inline-flex rounded-md bg-zinc-50 px-1.5 py-0.5 ring-1 ring-zinc-200"
        >
          <SlotBadge pattern={p} />
        </li>
      ))}
    </ul>
  );
}
