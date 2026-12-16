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
