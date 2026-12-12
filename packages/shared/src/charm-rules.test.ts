import { describe, expect, it } from "vitest";
import {
  buildSignatureKey,
  parseDecorationPattern,
  validateCharm,
  type CharmRuleContext,
} from "./charm-rules";

const ctx: CharmRuleContext = {
  slotRules: [
    {
      id: "r8_3",
      rarityId: "r8",
      slot1GroupId: "weapon_skill_2",
      slot2GroupId: "weapon_skill_1",
      slot3GroupId: "armor_s3_1",
      validDecorations: ["[W1]", "[W11]", "[W111]"],
      sortOrder: 3,
    },
    {
      id: "r5_6",
      rarityId: "r5",
      slot1GroupId: "weapon_skill_1",
      slot2GroupId: "armor_s3_1",
      slot3GroupId: null,
      validDecorations: ["[11]", "[2]", "[21]", "[3]"],
      sortOrder: 6,
    },
  ],
  skillGroupIdBySkillId: new Map([
    ["w2_offensive_guard_2", "weapon_skill_2"],
    ["w1_attack_1", "weapon_skill_1"],
    ["a31_agitator_1", "armor_s3_1"],
  ]),
};

const r8Charm = {
  rarityId: "r8",
  slot1SkillId: "w2_offensive_guard_2",
  slot2SkillId: "w1_attack_1",
  slot3SkillId: "a31_agitator_1",
  decorationPattern: "[W111]",
};

describe("validateCharm", () => {
  it("accepts the documented R8 example", () => {
    expect(validateCharm(r8Charm, ctx)).toEqual({
      valid: true,
      matchedRuleIds: ["r8_3"],
      warnings: [],
    });
  });

  it("infers rarity when it is omitted", () => {
    expect(validateCharm({ ...r8Charm, rarityId: null }, ctx).matchedRuleIds).toEqual(["r8_3"]);
  });

  it("rejects a decoration pattern the rule does not allow", () => {
    const result = validateCharm({ ...r8Charm, decorationPattern: "[3]" }, ctx);
    expect(result.valid).toBe(false);
    expect(result.warnings[0]).toContain("[W111]");
  });

  it("rejects skills in the wrong slot order", () => {
    const result = validateCharm(
      { ...r8Charm, slot1SkillId: "w1_attack_1", slot2SkillId: "w2_offensive_guard_2" },
      ctx,
    );
    expect(result.valid).toBe(false);
  });

  it("requires slot 3 to be empty when the rule has no third pool", () => {
    const twoSkill = {
      rarityId: "r5",
      slot1SkillId: "w1_attack_1",
      slot2SkillId: "a31_agitator_1",
      slot3SkillId: null,
      decorationPattern: "[21]",
    };
    expect(validateCharm(twoSkill, ctx).matchedRuleIds).toEqual(["r5_6"]);
    expect(validateCharm({ ...twoSkill, slot3SkillId: "w1_attack_1" }, ctx).valid).toBe(false);
  });

  it("warns but passes when no decoration pattern is given", () => {
    const result = validateCharm({ ...r8Charm, decorationPattern: null }, ctx);
    expect(result.valid).toBe(true);
    expect(result.warnings).toHaveLength(1);
  });

  it("reports unknown skills and rarities", () => {
    expect(validateCharm({ ...r8Charm, slot2SkillId: "nope" }, ctx).warnings).toEqual([
      "Unknown skill id: nope",
    ]);
    expect(validateCharm({ ...r8Charm, rarityId: "r9" }, ctx).valid).toBe(false);
  });
});

describe("buildSignatureKey", () => {
  it("is deterministic and marks empty slots", () => {
    expect(buildSignatureKey("base-v1", { ...r8Charm, slot3SkillId: null })).toBe(
      "base-v1|r8|w2_offensive_guard_2|w1_attack_1|-|[W111]",
    );
  });
});

describe("parseDecorationPattern", () => {
  it.each([
    ["[W111]", ["W1", "1", "1"]],
    ["[W1]", ["W1"]],
    ["[21]", ["2", "1"]],
    ["[3]", ["3"]],
    ["bad", []],
  ])("%s", (pattern, expected) => {
    expect(parseDecorationPattern(pattern)).toEqual(expected);
  });
});
