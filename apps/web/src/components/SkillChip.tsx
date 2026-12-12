import type { SlotCategory } from "@talisman-vault/shared";
import { skillById, skillGroupById } from "../data/reference";
import { useLocale } from "../i18n/locale";
import { cx } from "./ui";

export const CATEGORY_DOTS: Record<SlotCategory, string> = {
  weapon: "bg-rose-500",
  armor_1: "bg-teal-500",
  armor_2: "bg-blue-500",
  armor_3: "bg-fuchsia-500",
};

export function CategoryDot({ category }: { category: SlotCategory }) {
  return <span className={cx("size-2 shrink-0 rounded-full", CATEGORY_DOTS[category])} />;
}

/** A skill name with its pool color. */
export function SkillChip({ skillId }: { skillId: string | null }) {
  const { name } = useLocale();
  if (!skillId) return <span className="text-xs text-zinc-300">—</span>;
  const skill = skillById.get(skillId);
  if (!skill) return <span className="font-mono text-xs text-red-500">{skillId}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-zinc-700">
      <CategoryDot category={skill.group.slotCategory} />
      {name(skill)}
    </span>
  );
}

/** A skill pool reference (used in slot rule tables). */
export function PoolChip({ groupId }: { groupId: string | null }) {
  const { name } = useLocale();
  if (!groupId) return <span className="text-xs text-zinc-300">—</span>;
  const group = skillGroupById.get(groupId);
  if (!group) return <span className="font-mono text-xs text-red-500">{groupId}</span>;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-50 px-2 py-0.5 text-xs whitespace-nowrap text-zinc-700 ring-1 ring-zinc-200">
      <CategoryDot category={group.slotCategory} />
      {name(group)}
    </span>
  );
}
