import { SLOT_CATEGORIES } from "@talisman-vault/shared";
import { useState } from "react";
import { rulesets } from "../data/reference";
import { useLocale } from "../i18n/locale";
import { CategoryDot, PoolChip } from "../components/SkillChip";
import { SlotBadge } from "../components/SlotBadge";
import { Card, CardHeader, SegmentedControl } from "../components/ui";

export function RulesView() {
  const { name, m } = useLocale();
  const t = m.rules;
  const [rarityId, setRarityId] = useState(rulesets[rulesets.length - 1]?.id ?? "");
  const ruleset = rulesets.find((r) => r.id === rarityId);

  return (
    <Card>
      <CardHeader
        title={t.title}
        description={t.description}
        actions={
          <SegmentedControl
            label={t.rarityLabel}
            options={rulesets.map((r) => ({ value: r.id, label: r.rarityCode }))}
            value={rarityId}
            onChange={setRarityId}
          />
        }
      />
      {ruleset && (
        <>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-zinc-100 bg-zinc-50/60 px-5 py-3 text-xs text-zinc-600">
            <span>
              <span className="font-semibold text-zinc-900">{name(ruleset)}</span>
            </span>
            <span className="tabular-nums">{t.dropRate(ruleset.dropRatePercent)}</span>
            <span className="tabular-nums">{t.combinations(ruleset.slotRules.length)}</span>
            <span className="ml-auto flex flex-wrap items-center gap-3">
              {SLOT_CATEGORIES.map((category) => (
                <span key={category} className="inline-flex items-center gap-1.5">
                  <CategoryDot category={category} />
                  {m.categories[category]}
                </span>
              ))}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] tracking-wide text-zinc-500 uppercase">
                <tr className="border-b border-zinc-100">
                  <th className="py-2.5 pr-3 pl-5 font-medium">{t.columns.rule}</th>
                  <th className="px-3 py-2.5 font-medium">{t.columns.slot(1)}</th>
                  <th className="px-3 py-2.5 font-medium">{t.columns.slot(2)}</th>
                  <th className="px-3 py-2.5 font-medium">{t.columns.slot(3)}</th>
                  <th className="py-2.5 pr-5 pl-3 font-medium">{t.columns.decorations}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {ruleset.slotRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-zinc-50/70">
                    <td className="py-2.5 pr-3 pl-5 font-mono text-xs text-zinc-500">{rule.id}</td>
                    <td className="px-3 py-2.5">
                      <PoolChip groupId={rule.slot1GroupId} />
                    </td>
                    <td className="px-3 py-2.5">
                      <PoolChip groupId={rule.slot2GroupId} />
                    </td>
                    <td className="px-3 py-2.5">
                      <PoolChip groupId={rule.slot3GroupId} />
                    </td>
                    <td className="py-2.5 pr-5 pl-3">
                      <div className="flex flex-wrap gap-1.5">
                        {rule.validDecorations.map((p) => (
                          <SlotBadge key={p} pattern={p} />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  );
}
