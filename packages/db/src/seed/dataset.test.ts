import { validateCharm } from "@talisman-vault/shared";
import { describe, expect, it } from "vitest";
import { baseV1Seed, toCharmRuleContext, toRulesetDtos } from "./dataset";
import { buildSeedSql } from "./seed-sql";

describe("base-v1 seed dataset", () => {
  it("has the expected shape", () => {
    expect(baseV1Seed.rulesets).toHaveLength(4);
    expect(baseV1Seed.skillGroups).toHaveLength(10);
    expect(baseV1Seed.weapons).toHaveLength(14);
  });

  it("drop rates add up to 100%", () => {
    const total = baseV1Seed.rulesets.reduce((sum, r) => sum + r.dropRatePercent, 0);
    expect(total).toBe(100);
  });

  it("nests slot rules under each rarity", () => {
    const counts = Object.fromEntries(
      toRulesetDtos(baseV1Seed).map((r) => [r.id, r.slotRules.length]),
    );
    expect(counts).toEqual({ r5: 6, r6: 7, r7: 8, r8: 8 });
  });

  it("validates the documented API example against real seed data", () => {
    const result = validateCharm(
      {
        rarityId: "r8",
        slot1SkillId: "w2_offensive_guard_2",
        slot2SkillId: "w1_attack_1",
        slot3SkillId: "a31_agitator_1",
        decorationPattern: "[W111]",
      },
      toCharmRuleContext(baseV1Seed),
    );
    expect(result).toEqual({ valid: true, matchedRuleIds: ["r8_3"], warnings: [] });
  });
});

describe("buildSeedSql", () => {
  const sql = buildSeedSql(baseV1Seed, 1_700_000_000);

  it("upserts every reference table", () => {
    for (const table of ["rulesets", "skill_groups", "skills", "talisman_slot_rules", "weapons"]) {
      expect(sql).toContain(`INSERT INTO ${table} `);
    }
    expect(sql.match(/ON CONFLICT\(id\) DO UPDATE/g)).toHaveLength(5);
  });

  it("never overwrites rulesets.created_at", () => {
    const rulesetStatement = sql.split("INSERT INTO").find((s) => s.startsWith(" rulesets"));
    expect(rulesetStatement).not.toContain("created_at = excluded.created_at");
  });

  it("escapes single quotes", () => {
    const [weapon] = baseV1Seed.weapons;
    const quoted = { ...baseV1Seed, weapons: [{ ...weapon!, nameEn: "Hunter's Blade" }] };
    expect(buildSeedSql(quoted, 0)).toContain("'Hunter''s Blade'");
  });
});
