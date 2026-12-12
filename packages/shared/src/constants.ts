/** Ruleset used when a request does not specify one. */
export const DEFAULT_RULESET_VERSION = "base-v1";

/** Known ruleset versions. Add new expansions here (e.g. "ascendance-v2"). */
export const RULESET_VERSIONS = ["base-v1"] as const;

/** Tier letters, ordered from best to worst. */
export const TIERS = ["S", "A", "B", "C"] as const;

export const USER_ROLES = ["member", "squad_lead", "admin"] as const;

export const FOCUS_TAGS = ["current_meta", "ascendance_watch", "hybrid"] as const;

export const BOARD_SCOPES = ["charm", "weapon_board", "summary_board"] as const;

export const SLOT_CATEGORIES = ["weapon", "armor_1", "armor_2", "armor_3"] as const;

export const PROMOTION_REASONS = [
  "weapon_s",
  "multi_a_3plus",
  "weapon_a",
  "multi_b_3plus",
  "weapon_b",
  "all_c",
] as const;

/** Number of same-tier weapons needed to promote a charm one summary tier higher. */
export const MULTI_WEAPON_PROMOTION_THRESHOLD = 3;

/** Equipment box space modes: which summary tiers to keep. */
export const BOX_MODES = {
  S: ["S"],
  SA: ["S", "A"],
  SAB: ["S", "A", "B"],
  ALL: ["S", "A", "B", "C"],
} as const satisfies Record<string, readonly (typeof TIERS)[number][]>;

export const LOCALES = ["en", "zh-TW", "ja"] as const;
