import type {
  CharmRuleContext,
  RulesetDto,
  SkillGroupDto,
  SlotRuleDto,
  WeaponDto,
} from "@talisman-vault/shared";
import baseV1Json from "../../seeds/mhwilds-base-v1.json";
import { seedDatasetSchema, type SeedDataset } from "./seed-schema";

/** Parse and cross-check a raw seed dataset. Throws on invalid data. */
export function parseSeedDataset(raw: unknown): SeedDataset {
  return seedDatasetSchema.parse(raw);
}

/** The validated base game (`base-v1`) seed dataset. */
export const baseV1Seed: SeedDataset = parseSeedDataset(baseV1Json);

/** Rulesets with nested slot rules, shaped like `GET /api/v1/rulesets`. */
export function toRulesetDtos(seed: SeedDataset): RulesetDto[] {
  return [...seed.rulesets]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((r) => ({
      ...r,
      slotRules: seed.slotRules
        .filter((rule) => rule.rarityId === r.id)
        .sort((a, b) => a.sortOrder - b.sortOrder) satisfies SlotRuleDto[],
    }));
}

/** Skill groups with nested skills, shaped like `GET /api/v1/skill-groups`. */
export function toSkillGroupDtos(seed: SeedDataset): SkillGroupDto[] {
  return [...seed.skillGroups].sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Weapons, shaped like `GET /api/v1/weapons`. */
export function toWeaponDtos(seed: SeedDataset): WeaponDto[] {
  return [...seed.weapons].sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Build the lookup context required by `validateCharm`. */
export function toCharmRuleContext(seed: SeedDataset): CharmRuleContext {
  return {
    slotRules: seed.slotRules,
    skillGroupIdBySkillId: new Map(
      seed.skillGroups.flatMap((g) => g.skills.map((s) => [s.id, g.id] as const)),
    ),
  };
}
