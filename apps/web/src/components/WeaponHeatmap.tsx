import type { Tier } from "@talisman-vault/shared";
import { weapons } from "../data/reference";
import { useLocale } from "../i18n/locale";
import { TIER_STYLES, cx } from "./ui";

/** One cell per weapon, colored by that weapon's tier (empty = unrated). */
export function WeaponHeatmap({ tiers }: { tiers: Partial<Record<string, Tier>> }) {
  const { name, m } = useLocale();
  return (
    <div className="flex gap-0.5">
      {weapons.map((weapon) => {
        const tier = tiers[weapon.id];
        return (
          <span
            key={weapon.id}
            title={m.boards.weaponTierTooltip(name(weapon), tier ?? m.tiers.unrated)}
            className={cx(
              "flex h-5 w-3.5 items-center justify-center rounded-[3px] text-[8px] font-bold",
              tier ? TIER_STYLES[tier].cell : "bg-zinc-100",
              tier === "S" ? "text-amber-950" : tier === "C" ? "text-zinc-600" : "text-white",
            )}
          >
            {tier}
          </span>
        );
      })}
    </div>
  );
}
