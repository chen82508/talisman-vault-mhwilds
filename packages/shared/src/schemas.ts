import { z } from "zod";
import {
  BOARD_SCOPES,
  DEFAULT_RULESET_VERSION,
  FOCUS_TAGS,
  SLOT_CATEGORIES,
  TIERS,
  USER_ROLES,
} from "./constants";

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export const tierSchema = z.enum(TIERS);
export const userRoleSchema = z.enum(USER_ROLES);
export const focusTagSchema = z.enum(FOCUS_TAGS);
export const boardScopeSchema = z.enum(BOARD_SCOPES);
export const slotCategorySchema = z.enum(SLOT_CATEGORIES);

export const idSchema = z.string().trim().min(1).max(128);
export const rulesetVersionSchema = z.string().trim().min(1).max(32);
/** Decoration slot pattern such as "[21]" or "[W111]". */
export const decorationPatternSchema = z.string().regex(/^\[W?\d{1,3}\]$/);

const nullableId = idSchema.nullable().optional().default(null);
const optionalText = (max: number) => z.string().trim().min(1).max(max).optional();

// ---------------------------------------------------------------------------
// Query parameters
// ---------------------------------------------------------------------------

export const rulesetQuerySchema = z.object({
  rulesetVersion: rulesetVersionSchema.default(DEFAULT_RULESET_VERSION),
});

export const skillGroupsQuerySchema = rulesetQuerySchema.extend({
  groupId: idSchema.optional(),
});

export const weaponTiersQuerySchema = z.object({
  tier: tierSchema.optional(),
  focusTag: focusTagSchema.optional(),
});

export const summaryQuerySchema = rulesetQuerySchema.extend({
  /** One or more tiers, comma separated: "S", "S,A", "S,A,B". */
  tier: z
    .string()
    .transform((value) => value.split(",").map((t) => t.trim().toUpperCase()))
    .pipe(z.array(tierSchema).min(1))
    .optional(),
});

export const charmsQuerySchema = z.object({
  skillId: idSchema.optional(),
  rarityId: idSchema.optional(),
  summaryTier: tierSchema.optional(),
  focusTag: focusTagSchema.optional(),
});

export const commentsQuerySchema = z.object({
  charmId: idSchema.optional(),
  weaponId: idSchema.optional(),
  boardScope: boardScopeSchema.optional(),
});

// ---------------------------------------------------------------------------
// Request bodies
// ---------------------------------------------------------------------------

export const charmValidateBodySchema = z.object({
  rarityId: nullableId,
  slot1SkillId: idSchema,
  slot2SkillId: nullableId,
  slot3SkillId: nullableId,
  decorationPattern: decorationPatternSchema.nullable().optional().default(null),
});

export const charmCreateBodySchema = charmValidateBodySchema.extend({
  rulesetVersion: rulesetVersionSchema.default(DEFAULT_RULESET_VERSION),
  focusTag: focusTagSchema.default("current_meta"),
  notesEn: optionalText(2000),
  notesJa: optionalText(2000),
  notesZhTw: optionalText(2000),
});

export const weaponTierUpdateBodySchema = z.object({
  tier: tierSchema,
  rationaleEn: optionalText(2000),
  rationaleJa: optionalText(2000),
  rationaleZhTw: optionalText(2000),
});

export const summaryRecalculateBodySchema = rulesetQuerySchema;

export const voteBodySchema = z.object({
  weaponId: nullableId,
  proposedTier: tierSchema,
  commentNote: optionalText(500),
});

export const commentBodySchema = z
  .object({
    charmId: nullableId,
    weaponId: nullableId,
    boardScope: boardScopeSchema.default("charm"),
    body: z.string().trim().min(1).max(4000),
  })
  .refine((c) => c.boardScope !== "charm" || c.charmId !== null, {
    message: "charmId is required when boardScope is 'charm'.",
    path: ["charmId"],
  })
  .refine((c) => c.boardScope !== "weapon_board" || c.weaponId !== null, {
    message: "weaponId is required when boardScope is 'weapon_board'.",
    path: ["weaponId"],
  });

export type CharmValidateBody = z.infer<typeof charmValidateBodySchema>;
export type CharmCreateBody = z.infer<typeof charmCreateBodySchema>;
export type WeaponTierUpdateBody = z.infer<typeof weaponTierUpdateBodySchema>;
export type VoteBody = z.infer<typeof voteBodySchema>;
export type CommentBody = z.infer<typeof commentBodySchema>;
export type SummaryQuery = z.infer<typeof summaryQuerySchema>;
