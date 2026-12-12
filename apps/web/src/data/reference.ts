/**
 * Reference data for the Phase 1 demo, read from the validated seed dataset at build time.
 * Phase 2 replaces this module with a typed client for GET /api/v1/{rulesets,skill-groups,weapons}.
 * The exported shapes already match those endpoint DTOs.
 */
import {
  baseV1Seed,
  toCharmRuleContext,
  toRulesetDtos,
  toSkillGroupDtos,
  toWeaponDtos,
} from "@talisman-vault/db/seed";
import type { SkillDto, SkillGroupDto } from "@talisman-vault/shared";

export const rulesetVersion = baseV1Seed.rulesetVersion;
export const rulesets = toRulesetDtos(baseV1Seed);
export const skillGroups = toSkillGroupDtos(baseV1Seed);
export const weapons = toWeaponDtos(baseV1Seed);
export const charmRuleContext = toCharmRuleContext(baseV1Seed);

export const skillGroupById = new Map(skillGroups.map((g) => [g.id, g]));

export const skillById = new Map<string, SkillDto & { group: SkillGroupDto }>(
  skillGroups.flatMap((group) => group.skills.map((skill) => [skill.id, { ...skill, group }])),
);

export const referenceStats = {
  rarities: rulesets.length,
  skillPools: skillGroups.length,
  skills: skillGroups.reduce((n, g) => n + g.skills.length, 0),
  slotRules: rulesets.reduce((n, r) => n + r.slotRules.length, 0),
  weapons: weapons.length,
};
