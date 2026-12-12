import { parseDecorationPattern } from "@talisman-vault/shared";
import { cx } from "./ui";

/**
 * Renders a decoration slot pattern such as "[W111]" or "[21]" as slot icons.
 * Weapon slots ("W1") are dark; armor slots show their size as filled pips.
 */
export function SlotBadge({ pattern, className }: { pattern: string; className?: string }) {
  const tokens = parseDecorationPattern(pattern);
  if (tokens.length === 0) {
    return <span className="font-mono text-xs text-zinc-400">{pattern}</span>;
  }
  return (
    <span
      className={cx("inline-flex items-center gap-0.5 rounded-md bg-zinc-100 p-0.5", className)}
      title={pattern}
    >
      {tokens.map((token, index) => {
        const isWeapon = token.startsWith("W");
        const size = Number(isWeapon ? token.slice(1) : token);
        return (
          <span
            key={index}
            className={cx(
              "inline-flex h-5 min-w-5 items-center justify-center gap-px rounded-[5px] px-1",
              isWeapon ? "bg-zinc-900 text-amber-300" : "bg-white ring-1 ring-zinc-300",
            )}
          >
            {isWeapon && <span className="text-[9px] leading-none font-bold">W</span>}
            {Array.from({ length: size }, (_, i) => (
              <span
                key={i}
                className={cx("size-1.5 rounded-full", isWeapon ? "bg-amber-300" : "bg-zinc-500")}
              />
            ))}
          </span>
        );
      })}
    </span>
  );
}
