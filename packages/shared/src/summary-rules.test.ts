import { describe, expect, it } from "vitest";
import { compareTiers, computeSummary, countTiers, isTierInBoxMode } from "./summary-rules";
import type { Tier } from "./types";

const repeat = (tier: Tier, n: number): Tier[] => Array.from({ length: n }, () => tier);

describe("countTiers", () => {
  it("ignores unrated weapons", () => {
    expect(countTiers(["S", null, "A", undefined, "C", "C"])).toEqual({
      sCount: 1,
      aCount: 1,
      bCount: 0,
      cCount: 2,
    });
  });
});

describe("computeSummary", () => {
  it.each<[string, (Tier | null)[], Tier, string]>([
    ["single S", ["S", "C"], "S", "weapon_s"],
    ["three A", repeat("A", 3), "S", "multi_a_3plus"],
    ["two A", repeat("A", 2), "A", "weapon_a"],
    ["one A beats many B", ["A", ...repeat("B", 5)], "A", "weapon_a"],
    ["three B", repeat("B", 3), "A", "multi_b_3plus"],
    ["two B", ["B", "B", "C"], "B", "weapon_b"],
    ["all C", repeat("C", 14), "C", "all_c"],
    ["unrated", [], "C", "all_c"],
    ["unrated with nulls", [null, null], "C", "all_c"],
  ])("%s", (_label, tiers, expectedTier, expectedReason) => {
    const result = computeSummary(tiers);
    expect(result.summaryTier).toBe(expectedTier);
    expect(result.promotionReason).toBe(expectedReason);
  });

  it("prefers weapon_s over multi_a_3plus when both apply", () => {
    expect(computeSummary(["S", "A", "A", "A"]).promotionReason).toBe("weapon_s");
  });
});

describe("box modes", () => {
  it("keeps only the selected tiers", () => {
    expect(isTierInBoxMode("S", "S")).toBe(true);
    expect(isTierInBoxMode("A", "S")).toBe(false);
    expect(isTierInBoxMode("B", "SAB")).toBe(true);
    expect(isTierInBoxMode("C", "SAB")).toBe(false);
  });

  it("sorts tiers best first", () => {
    expect((["C", "S", "B", "A"] as Tier[]).sort(compareTiers)).toEqual(["S", "A", "B", "C"]);
  });
});
