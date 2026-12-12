import { BOX_MODES, MULTI_WEAPON_PROMOTION_THRESHOLD, TIERS } from "./constants";
import type { BoxMode, SummaryResult, Tier, TierCounts } from "./types";

/**
 * Count how many weapons rated a charm at each tier.
 * `null` / `undefined` entries represent unrated weapons and are ignored.
 */
export function countTiers(tiers: Iterable<Tier | null | undefined>): TierCounts {
  const counts: TierCounts = { sCount: 0, aCount: 0, bCount: 0, cCount: 0 };
  for (const tier of tiers) {
    switch (tier) {
      case "S":
        counts.sCount++;
        break;
      case "A":
        counts.aCount++;
        break;
      case "B":
        counts.bCount++;
        break;
      case "C":
        counts.cCount++;
        break;
      default:
        break;
    }
  }
  return counts;
}

/**
 * Compute the 15th cross-weapon summary tier from per-weapon tiers.
 *
 * Rules are evaluated top-down; the first match wins:
 *  - S: any weapon is S, or >= 3 weapons are A
 *  - A: any weapon is A, or >= 3 weapons are B
 *  - B: at least one weapon is B
 *  - C: every weapon is C or unrated
 */
export function computeSummaryFromCounts(counts: TierCounts): SummaryResult {
  const threshold = MULTI_WEAPON_PROMOTION_THRESHOLD;
  if (counts.sCount > 0) return { ...counts, summaryTier: "S", promotionReason: "weapon_s" };
  if (counts.aCount >= threshold)
    return { ...counts, summaryTier: "S", promotionReason: "multi_a_3plus" };
  if (counts.aCount > 0) return { ...counts, summaryTier: "A", promotionReason: "weapon_a" };
  if (counts.bCount >= threshold)
    return { ...counts, summaryTier: "A", promotionReason: "multi_b_3plus" };
  if (counts.bCount > 0) return { ...counts, summaryTier: "B", promotionReason: "weapon_b" };
  return { ...counts, summaryTier: "C", promotionReason: "all_c" };
}

/** Convenience wrapper: count tiers, then compute the summary. */
export function computeSummary(tiers: Iterable<Tier | null | undefined>): SummaryResult {
  return computeSummaryFromCounts(countTiers(tiers));
}

/** Sort comparator: S before A before B before C. */
export function compareTiers(a: Tier, b: Tier): number {
  return TIERS.indexOf(a) - TIERS.indexOf(b);
}

/** Tiers kept under a given equipment box space mode. */
export function tiersForBoxMode(mode: BoxMode): readonly Tier[] {
  return BOX_MODES[mode];
}

/** Whether a summary tier should be kept under a given equipment box space mode. */
export function isTierInBoxMode(tier: Tier, mode: BoxMode): boolean {
  return tiersForBoxMode(mode).includes(tier);
}
