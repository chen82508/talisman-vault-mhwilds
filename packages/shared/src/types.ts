import type {
  BOARD_SCOPES,
  BOX_MODES,
  FOCUS_TAGS,
  LOCALES,
  PROMOTION_REASONS,
  RULESET_VERSIONS,
  SLOT_CATEGORIES,
  TIERS,
  USER_ROLES,
} from "./constants";

export type Tier = (typeof TIERS)[number];
export type UserRole = (typeof USER_ROLES)[number];
export type FocusTag = (typeof FOCUS_TAGS)[number];
export type BoardScope = (typeof BOARD_SCOPES)[number];
export type SlotCategory = (typeof SLOT_CATEGORIES)[number];
export type PromotionReason = (typeof PROMOTION_REASONS)[number];
export type RulesetVersion = (typeof RULESET_VERSIONS)[number];
export type BoxMode = keyof typeof BOX_MODES;
export type Locale = (typeof LOCALES)[number];

/** Any record that carries names in all supported locales. */
export interface LocalizedNames {
  nameEn: string;
  nameJa: string;
  nameZhTw: string;
}

// ---------------------------------------------------------------------------
// Reference data DTOs (rulesets, skill pools, slot rules, weapons)
// ---------------------------------------------------------------------------

export interface SlotRuleDto {
  id: string;
  rarityId: string;
  slot1GroupId: string;
  slot2GroupId: string;
  slot3GroupId: string | null;
  validDecorations: string[];
  sortOrder: number;
}

export interface RulesetDto extends LocalizedNames {
  id: string;
  rulesetVersion: string;
  rarityCode: string;
  dropRatePercent: number;
  sortOrder: number;
  slotRules: SlotRuleDto[];
}

export interface SkillDto extends LocalizedNames {
  id: string;
  skillKey: string;
  level: number;
}

export interface SkillGroupDto extends LocalizedNames {
  id: string;
  rulesetVersion: string;
  code: string;
  slotCategory: SlotCategory;
  sortOrder: number;
  skills: SkillDto[];
}

export interface WeaponDto extends LocalizedNames {
  id: string;
  slug: string;
  sortOrder: number;
}

// ---------------------------------------------------------------------------
// Charm, tier, and summary DTOs
// ---------------------------------------------------------------------------

export interface CharmSkillSlots {
  slot1SkillId: string | null;
  slot2SkillId: string | null;
  slot3SkillId: string | null;
}

export interface CharmDto extends CharmSkillSlots {
  id: string;
  rulesetVersion: string;
  rarityId: string | null;
  decorationPattern: string | null;
  signatureKey: string;
  focusTag: FocusTag;
  isRuleVerified: boolean;
  notesEn: string | null;
  notesJa: string | null;
  notesZhTw: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface WeaponCharmTierDto {
  charmId: string;
  weaponId: string;
  tier: Tier;
  rationaleEn: string | null;
  rationaleJa: string | null;
  rationaleZhTw: string | null;
  updatedAt: number;
}

export interface TierCounts {
  sCount: number;
  aCount: number;
  bCount: number;
  cCount: number;
}

export interface SummaryResult extends TierCounts {
  summaryTier: Tier;
  promotionReason: PromotionReason;
}

export interface CrossWeaponSummaryDto extends SummaryResult {
  charmId: string;
  rulesetVersion: string;
  computedAt: number;
}

// ---------------------------------------------------------------------------
// Validation, community, and API envelope DTOs
// ---------------------------------------------------------------------------

export interface CharmValidationResult {
  valid: boolean;
  matchedRuleIds: string[];
  warnings: string[];
}

export interface UserDto {
  id: string;
  discordId: string;
  discordUsername: string;
  discordGlobalName: string | null;
  discordAvatarHash: string | null;
  role: UserRole;
}

export interface HealthDto {
  status: "ok" | "degraded";
  version: string;
  timestamp: number;
  database?: "ok" | "unavailable";
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
