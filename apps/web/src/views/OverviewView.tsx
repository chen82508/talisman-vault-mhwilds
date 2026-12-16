import { TIERS, type PromotionReason, type Tier } from "@talisman-vault/shared";
import { referenceStats, rulesets } from "../data/reference";
import { boardCharms } from "../data/sample-charms";
import { useLocale } from "../i18n/locale";
import { SlotBadge } from "../components/SlotBadge";
import { Card, CardHeader, StatTile, TIER_STYLES, TierBadge, cx } from "../components/ui";

const RARITY_BAR = ["bg-zinc-400", "bg-sky-500", "bg-violet-500", "bg-amber-400"];

const SUMMARY_RULES: { tier: Tier; reasons: PromotionReason[] }[] = [
  { tier: "S", reasons: ["weapon_s", "multi_a_3plus"] },
  { tier: "A", reasons: ["weapon_a", "multi_b_3plus"] },
  { tier: "B", reasons: ["weapon_b"] },
  { tier: "C", reasons: ["all_c"] },
];

/** Phases already delivered (1-based count). */
const COMPLETED_PHASES = 1;

export function OverviewView() {
  const { name, m } = useLocale();
  const t = m.overview;
  const tierDistribution = TIERS.map((tier) => ({
    tier,
    count: boardCharms.filter((c) => c.summary.summaryTier === tier).length,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatTile
          label={t.stats.rarities}
          value={referenceStats.rarities}
          hint={t.stats.raritiesHint}
        />
        <StatTile
          label={t.stats.skillPools}
          value={referenceStats.skillPools}
          hint={t.stats.skillPoolsHint}
        />
        <StatTile label={t.stats.skills} value={referenceStats.skills} hint={t.stats.skillsHint} />
        <StatTile
          label={t.stats.rollPatterns}
          value={referenceStats.slotRules}
          hint={t.stats.rollPatternsHint}
        />
        <StatTile
          label={t.stats.weaponBoards}
          value={`${referenceStats.weapons} + 1`}
          hint={t.stats.weaponBoardsHint}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={t.dropRates.title} description={t.dropRates.description} />
          <div className="space-y-5 p-5">
            <div className="flex h-3 overflow-hidden rounded-full">
              {rulesets.map((r, i) => (
                <div
                  key={r.id}
                  className={RARITY_BAR[i % RARITY_BAR.length]}
                  style={{ width: `${r.dropRatePercent}%` }}
                  title={`${r.rarityCode}: ${r.dropRatePercent}%`}
                />
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {rulesets.map((r, i) => (
                <div key={r.id} className="rounded-lg border border-zinc-100 p-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={cx("size-2 rounded-full", RARITY_BAR[i % RARITY_BAR.length])}
                    />
                    <span className="text-xs font-semibold text-zinc-900">{r.rarityCode}</span>
                    <span className="ml-auto text-lg font-semibold tabular-nums">
                      {r.dropRatePercent}%
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-zinc-500">{name(r)}</p>
                  <ul className="mt-3 flex flex-col items-start gap-1.5">
                    {[...new Set(r.slotRules.flatMap((s) => s.validDecorations))].map((p) => (
                      <li
                        key={p}
                        className="rounded-md bg-zinc-50 px-1.5 py-1 ring-1 ring-zinc-200/70"
                      >
                        <SlotBadge pattern={p} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title={t.summaryRules.title} description={t.summaryRules.description} />
          <ul className="divide-y divide-zinc-100">
            {SUMMARY_RULES.map((rule) => (
              <li key={rule.tier} className="flex items-center gap-3 px-5 py-3">
                <TierBadge tier={rule.tier} />
                <div className="min-w-0">
                  <p className="text-sm text-zinc-800">{t.summaryRules[rule.tier]}</p>
                  <p className="font-mono text-[11px] text-zinc-400">{rule.reasons.join(" · ")}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title={t.distribution.title} description={t.distribution.description} />
          <div className="space-y-2.5 p-5">
            {tierDistribution.map(({ tier, count }) => (
              <div key={tier} className="flex items-center gap-3">
                <TierBadge tier={tier} size="sm" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={cx("h-full rounded-full", TIER_STYLES[tier].bar)}
                    style={{ width: `${(count / boardCharms.length) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right text-sm text-zinc-600 tabular-nums">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title={t.progress.title} />
          <ol className="space-y-3 p-5">
            {t.progress.phases.map((phase, i) => {
              const done = i < COMPLETED_PHASES;
              return (
                <li key={phase.label} className="flex gap-3">
                  <span
                    className={cx(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                      done ? "bg-emerald-500 text-white" : "bg-zinc-100 text-zinc-500",
                    )}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-zinc-800">
                      {t.progress.phase(i + 1, phase.label)}
                    </p>
                    <p className="text-xs text-zinc-500">{phase.detail}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </div>
  );
}
