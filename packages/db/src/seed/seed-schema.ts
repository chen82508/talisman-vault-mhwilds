import { z } from "zod";
import { decorationPatternSchema, idSchema, slotCategorySchema } from "@talisman-vault/shared";

const localized = {
  nameEn: z.string().min(1),
  nameJa: z.string().min(1),
  nameZhTw: z.string().min(1),
};

export const seedSkillSchema = z.object({
  id: idSchema,
  skillKey: z.string().min(1),
  level: z.number().int().min(1),
  ...localized,
});

export const seedSkillGroupSchema = z.object({
  id: idSchema,
  rulesetVersion: z.string().min(1),
  code: z.string().min(1),
  slotCategory: slotCategorySchema,
  sortOrder: z.number().int(),
  skills: z.array(seedSkillSchema).min(1),
  ...localized,
});

export const seedRulesetSchema = z.object({
  id: idSchema,
  rulesetVersion: z.string().min(1),
  rarityCode: z.string().min(1),
  dropRatePercent: z.number().int().min(0).max(100),
  sortOrder: z.number().int(),
  ...localized,
});

export const seedSlotRuleSchema = z.object({
  id: idSchema,
  rarityId: idSchema,
  slot1GroupId: idSchema,
  slot2GroupId: idSchema,
  slot3GroupId: idSchema.nullable(),
  validDecorations: z.array(decorationPatternSchema).min(1),
  sortOrder: z.number().int(),
});

export const seedWeaponSchema = z.object({
  id: idSchema,
  slug: z.string().regex(/^[a-z0-9-]+$/),
  sortOrder: z.number().int(),
  ...localized,
});

export const seedDatasetSchema = z
  .object({
    rulesetVersion: z.string().min(1),
    updateNote: z.string().optional(),
    rulesets: z.array(seedRulesetSchema).min(1),
    skillGroups: z.array(seedSkillGroupSchema).min(1),
    slotRules: z.array(seedSlotRuleSchema).min(1),
    weapons: z.array(seedWeaponSchema).min(1),
  })
  .superRefine((data, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    const unique = (label: string, ids: string[]) => {
      const seen = new Set<string>();
      for (const id of ids) {
        if (seen.has(id)) issue(`Duplicate ${label} id: ${id}`);
        seen.add(id);
      }
      return seen;
    };

    const rulesetIds = unique(
      "ruleset",
      data.rulesets.map((r) => r.id),
    );
    const groupIds = unique(
      "skill group",
      data.skillGroups.map((g) => g.id),
    );
    unique(
      "skill",
      data.skillGroups.flatMap((g) => g.skills.map((s) => s.id)),
    );
    unique(
      "slot rule",
      data.slotRules.map((r) => r.id),
    );
    unique(
      "weapon",
      data.weapons.map((w) => w.id),
    );
    unique(
      "weapon slug",
      data.weapons.map((w) => w.slug),
    );

    for (const rule of data.slotRules) {
      if (!rulesetIds.has(rule.rarityId))
        issue(`Slot rule ${rule.id}: unknown rarity ${rule.rarityId}`);
      for (const g of [rule.slot1GroupId, rule.slot2GroupId, rule.slot3GroupId]) {
        if (g !== null && !groupIds.has(g)) issue(`Slot rule ${rule.id}: unknown skill group ${g}`);
      }
    }

    const versioned = [...data.rulesets, ...data.skillGroups];
    for (const row of versioned) {
      if (row.rulesetVersion !== data.rulesetVersion) {
        issue(`${row.id}: rulesetVersion ${row.rulesetVersion} != dataset ${data.rulesetVersion}`);
      }
    }
  });

export type SeedDataset = z.infer<typeof seedDatasetSchema>;
