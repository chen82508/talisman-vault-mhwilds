/**
 * Drizzle ORM schema for Cloudflare D1 (SQLite).
 * Source of truth: docs/d1_database_schema_drizzle_orm.md. Keep both in sync.
 * Timestamps are Unix epoch seconds.
 */
import { sqliteTable, text, integer, uniqueIndex, index } from "drizzle-orm/sqlite-core";

/**
 * 1. Rulesets (Rarity / Appraised Talisman Tiers, e.g., R5..R8)
 * Stable language-agnostic IDs (e.g., "r5", "r6", "r7", "r8").
 * Localized names hold rarity + in-game appraised talisman names.
 */
export const rulesets = sqliteTable(
  "rulesets",
  {
    id: text("id").primaryKey(), // e.g., "r5", "r6", "r7", "r8"
    rulesetVersion: text("ruleset_version").notNull().default("base-v1"), // e.g., "base-v1", "ascendance-v2"
    rarityCode: text("rarity_code").notNull(), // e.g., "R5", "R6", "R7", "R8"
    dropRatePercent: integer("drop_rate_percent").notNull(), // e.g., 59, 27, 11, 3
    nameEn: text("name_en").notNull(), // e.g., "Rarity 8 Talisman"
    nameJa: text("name_ja").notNull(), // Japanese display name
    nameZhTw: text("name_zh_tw").notNull(), // Traditional Chinese display name
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at").notNull(),
  },
  (table) => [index("idx_rulesets_version").on(table.rulesetVersion)],
);

/**
 * 2. Talisman Slot Rules
 * Defines valid combinations of skill pools across slots 1..3 and allowed decoration slots.
 * validDecorationsJson is stored as a JSON string array, e.g., '["[W1]","[W11]","[W111]"]',
 * and rendered as slot badges/icons on Web & Mobile clients.
 */
export const talismanSlotRules = sqliteTable(
  "talisman_slot_rules",
  {
    id: text("id").primaryKey(),
    rulesetId: text("ruleset_id")
      .notNull()
      .references(() => rulesets.id, { onDelete: "cascade" }),
    slot1GroupId: text("slot_1_group_id")
      .notNull()
      .references(() => skillGroups.id),
    slot2GroupId: text("slot_2_group_id")
      .notNull()
      .references(() => skillGroups.id),
    slot3GroupId: text("slot_3_group_id").references(() => skillGroups.id), // nullable when only 2 skill pools exist
    validDecorationsJson: text("valid_decorations_json").notNull(), // JSON string[] e.g. ["[W1]","[W11]","[W111]"]
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [index("idx_slot_rules_ruleset").on(table.rulesetId)],
);

/**
 * 3. Skill Groups (The 10 skill pools: weapon 1-slot 1, weapon 2-slot 1..2, weapon 3-slot 1,
 * armor 1-slot 1..3, armor 2-slot 1..2, armor 3-slot 1. Pools are named by decoration size.)
 */
export const skillGroups = sqliteTable(
  "skill_groups",
  {
    id: text("id").primaryKey(), // e.g., "weapon_skill_1", "armor_s1_1", "armor_s3_1"
    rulesetVersion: text("ruleset_version").notNull().default("base-v1"),
    code: text("code").notNull(), // canonical code, e.g., "weapon-1-1" (category-size-index)
    nameEn: text("name_en").notNull(), // e.g., "Weapon Slot 1 Pool 1"
    nameJa: text("name_ja").notNull(), // Japanese display name
    nameZhTw: text("name_zh_tw").notNull(), // Traditional Chinese display name
    slotCategory: text("slot_category").notNull(), // "weapon" | "armor_1" | "armor_2" | "armor_3"
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [uniqueIndex("uq_skill_groups_version_code").on(table.rulesetVersion, table.code)],
);

/**
 * 4. Skills (Individual skill + level entries within each pool)
 */
export const skills = sqliteTable(
  "skills",
  {
    id: text("id").primaryKey(), // e.g., "w1_attack_1", "w1_offensive_guard_1", "a31_burst_offensive_1"
    groupId: text("group_id")
      .notNull()
      .references(() => skillGroups.id, { onDelete: "cascade" }),
    skillKey: text("skill_key").notNull(), // base skill identifier without level, e.g., "attack", "offensive_guard"
    level: integer("level").notNull().default(1),
    nameEn: text("name_en").notNull(), // e.g., "Attack Lv1"
    nameJa: text("name_ja").notNull(), // Japanese display name
    nameZhTw: text("name_zh_tw").notNull(), // Traditional Chinese display name
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    index("idx_skills_group").on(table.groupId),
    index("idx_skills_key").on(table.skillKey),
  ],
);

/**
 * 5. Weapons (All 14 weapon types)
 */
export const weapons = sqliteTable("weapons", {
  id: text("id").primaryKey(), // e.g., "great_sword", "long_sword", "charge_blade"
  slug: text("slug").notNull().unique(),
  nameEn: text("name_en").notNull(),
  nameJa: text("name_ja").notNull(),
  nameZhTw: text("name_zh_tw").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * 6. Charms (Tracked talisman combinations / entries evaluated by the squad)
 * Stores skill IDs & decoration pattern so validity against slot rules can be checked.
 */
export const charms = sqliteTable(
  "charms",
  {
    id: text("id").primaryKey(),
    rulesetVersion: text("ruleset_version").notNull().default("base-v1"),
    rarityId: text("rarity_id").references(() => rulesets.id), // optional/inferred rarity (R5..R8)
    slot1SkillId: text("slot_1_skill_id").references(() => skills.id),
    slot2SkillId: text("slot_2_skill_id").references(() => skills.id),
    slot3SkillId: text("slot_3_skill_id").references(() => skills.id),
    decorationPattern: text("decoration_pattern"), // e.g., "[W111]", "[21]", or null
    signatureKey: text("signature_key").notNull().unique(), // normalized deterministic key for deduplication
    focusTag: text("focus_tag").notNull().default("current_meta"), // "current_meta" | "ascendance_watch" | "hybrid"
    isRuleVerified: integer("is_rule_verified").notNull().default(1), // 1 = matches valid slot/skill pool rules
    notesZhTw: text("notes_zh_tw"),
    notesJa: text("notes_ja"),
    notesEn: text("notes_en"),
    createdByUserId: text("created_by_user_id").references(() => users.id),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [index("idx_charms_version_focus").on(table.rulesetVersion, table.focusTag)],
);

/**
 * 7. Weapon Charm Tiers (Per-weapon S / A / B / C rating)
 * tier: "S" | "A" | "B" | "C"
 */
export const weaponCharmTiers = sqliteTable(
  "weapon_charm_tiers",
  {
    id: text("id").primaryKey(),
    charmId: text("charm_id")
      .notNull()
      .references(() => charms.id, { onDelete: "cascade" }),
    weaponId: text("weapon_id")
      .notNull()
      .references(() => weapons.id, { onDelete: "cascade" }),
    tier: text("tier").notNull(), // "S" | "A" | "B" | "C"
    rationaleZhTw: text("rationale_zh_tw"),
    rationaleJa: text("rationale_ja"),
    rationaleEn: text("rationale_en"),
    updatedByUserId: text("updated_by_user_id").references(() => users.id),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    uniqueIndex("uq_weapon_charm_tier").on(table.charmId, table.weaponId),
    index("idx_wct_weapon_tier").on(table.weaponId, table.tier),
  ],
);

/**
 * 8. Cross-Weapon Summary (15th Aggregated Board across all 14 weapons)
 * Computed & cached whenever weapon tiers change so reads remain fast and cheap.
 * Aggregation rules:
 *  - S: any weapon has S, OR >= 3 weapons have A
 *  - A: any weapon has A, OR >= 3 weapons have B
 *  - B: at least one weapon has B (and not A/S)
 *  - C: all weapons are C (or unrated)
 */
export const crossWeaponSummary = sqliteTable(
  "cross_weapon_summary",
  {
    charmId: text("charm_id")
      .primaryKey()
      .references(() => charms.id, { onDelete: "cascade" }),
    rulesetVersion: text("ruleset_version").notNull().default("base-v1"),
    summaryTier: text("summary_tier").notNull(), // "S" | "A" | "B" | "C"
    sCount: integer("s_count").notNull().default(0),
    aCount: integer("a_count").notNull().default(0),
    bCount: integer("b_count").notNull().default(0),
    cCount: integer("c_count").notNull().default(0),
    promotionReason: text("promotion_reason").notNull(), // e.g., "weapon_s", "multi_a_3plus", "weapon_a", "multi_b_3plus", "weapon_b", "all_c"
    computedAt: integer("computed_at").notNull(),
  },
  (table) => [index("idx_summary_version_tier").on(table.rulesetVersion, table.summaryTier)],
);

/**
 * 9. Users (Authenticated via Discord OAuth; introduced in MVP, unused by Demo v1)
 */
export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  discordId: text("discord_id").notNull().unique(),
  discordUsername: text("discord_username").notNull(),
  discordGlobalName: text("discord_global_name"),
  discordAvatarHash: text("discord_avatar_hash"),
  role: text("role").notNull().default("member"), // "member" | "squad_lead" | "admin"
  createdAt: integer("created_at").notNull(),
  lastLoginAt: integer("last_login_at").notNull(),
});

/**
 * 10. Charm Votes (Tier rating votes per weapon or summary board)
 * proposedTier: "S" | "A" | "B" | "C"
 * weaponId: null means voting on cross-weapon summary / general charm standing
 */
export const charmVotes = sqliteTable(
  "charm_votes",
  {
    id: text("id").primaryKey(),
    charmId: text("charm_id")
      .notNull()
      .references(() => charms.id, { onDelete: "cascade" }),
    weaponId: text("weapon_id").references(() => weapons.id, {
      onDelete: "cascade",
    }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    proposedTier: text("proposed_tier").notNull(), // "S" | "A" | "B" | "C"
    commentNote: text("comment_note"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (table) => [
    index("idx_votes_charm_weapon").on(table.charmId, table.weaponId),
    index("idx_votes_user").on(table.userId),
  ],
);

/**
 * 11. Charm Comments (Discussion threads on charms, weapon boards, or summary rules)
 */
export const charmComments = sqliteTable(
  "charm_comments",
  {
    id: text("id").primaryKey(),
    charmId: text("charm_id").references(() => charms.id, {
      onDelete: "cascade",
    }),
    weaponId: text("weapon_id").references(() => weapons.id, {
      onDelete: "cascade",
    }),
    boardScope: text("board_scope").notNull().default("charm"), // "charm" | "weapon_board" | "summary_board"
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at"),
  },
  (table) => [
    index("idx_comments_charm").on(table.charmId, table.createdAt),
    index("idx_comments_weapon_scope").on(table.weaponId, table.boardScope),
  ],
);
