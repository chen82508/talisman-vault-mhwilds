import type { PromotionReason, SlotCategory } from "@talisman-vault/shared";

/**
 * English UI strings. This bundle defines the `Messages` shape; every other locale must
 * provide the same keys. Use functions for strings with values so word order can differ.
 */
export const en = {
  meta: {
    siteTitle: "Talisman Vault (MHWilds)",
    pageTitle: (view: string) => `${view} · Talisman Vault (MHWilds)`,
    description: "Talisman tier boards for Monster Hunter Wilds.",
  },
  app: {
    brandName: "Talisman Vault",
    brandGame: "MHWilds",
    homeLabel: "Talisman Vault home",
    tagline: "Decide which appraised talismans deserve equipment box space.",
    languageLabel: "Language",
    mainNav: "Main navigation",
    footerBuild: "Demo v1 · Phase 1 preview",
    footerDisclaimer: "Unofficial fan project. Not affiliated with Capcom.",
  },
  views: {
    overview: "Overview",
    boards: "Tier boards",
    rules: "Skill roll table",
    skills: "Skill pools",
  },
  tiers: {
    unrated: "Unrated",
    all: "All",
  },
  categories: {
    weapon: "Weapon",
    armor_1: "Armor · 1-slot",
    armor_2: "Armor · 2-slot",
    armor_3: "Armor · 3-slot",
  } satisfies Record<SlotCategory, string>,
  decorationSlots: {
    weapon: (size: number) => `Weapon decoration slot, size ${size}`,
    armor: (size: number) => `Armor decoration slot, size ${size}`,
  },
  promotionReasons: {
    weapon_s: "A weapon rates S",
    multi_a_3plus: "3+ weapons rate A",
    weapon_a: "A weapon rates A",
    multi_b_3plus: "3+ weapons rate B",
    weapon_b: "A weapon rates B",
    all_c: "All C or unrated",
  } satisfies Record<PromotionReason, string>,
  overview: {
    stats: {
      rarities: "Rarities",
      raritiesHint: "R5 – R8",
      skillPools: "Skill pools",
      skillPoolsHint: "4 weapon · 6 armor",
      skills: "Skills",
      skillsHint: "incl. levels",
      rollPatterns: "Roll patterns",
      rollPatternsHint: "legal skill pool combinations",
      weaponBoards: "Weapon boards",
      weaponBoardsHint: "+ summary board",
    },
    dropRates: {
      title: "Appraisal drop rates",
      description: "Share of appraised talismans by rarity.",
    },
    summaryRules: {
      title: "Summary board rules",
      description: "How 14 weapon ratings roll up into the 15th board. First match wins.",
      S: "Any weapon rates S, or 3+ weapons rate A",
      A: "Any weapon rates A, or 3+ weapons rate B",
      B: "At least one weapon rates B",
      C: "Every weapon rates C or is unrated",
    },
    distribution: {
      title: "Sample board distribution",
      description: "Summary tiers of the demo charms.",
    },
    progress: {
      title: "Demo v1 progress",
      phase: (n: number, label: string) => `Phase ${n} · ${label}`,
      phases: [
        { label: "Foundation", detail: "Monorepo, schema, seed, shared logic" },
        { label: "Rules & boards API", detail: "Reference data, charm validation, tiers" },
        { label: "Live web boards", detail: "Boards on real data, box-space filter" },
      ],
    },
  },
  boards: {
    navLabel: "Boards",
    summaryBoard: "Summary board",
    summaryBoardTitle: "Cross-weapon summary board",
    weaponsHeading: "Weapons",
    weaponBoardTitle: (weapon: string) => `${weapon} board`,
    sampleBadge: "Sample data",
    sampleNotice: "Placeholder ratings for the UI demo. Real ratings arrive in Phase 2.",
    boxSpace: "Box space",
    boxFilterLabel: "Equipment box filter",
    columns: {
      tier: "Tier",
      rarity: "Rarity",
      skills: "Skills",
      slots: "Decoration slots",
      weapons: "14 weapons",
      note: "Note",
      reason: "Reason",
    },
    failsRuleCheck: "Fails rule check",
    empty: (tiers: string) => `No charms in ${tiers} for this board yet.`,
    showing: (shown: number, total: number) => `Showing ${shown} of ${total}`,
    weaponTierTooltip: (weapon: string, tier: string) => `${weapon}: ${tier}`,
  },
  rules: {
    title: "Talisman skill roll table",
    description:
      "For each rarity: which skill pool each skill slot rolls from, and which decoration slots can come with it.",
    rarityLabel: "Rarity",
    dropRate: (percent: number) => `Drop rate ${percent}%`,
    combinations: (count: number) => `${count} combinations`,
    columns: {
      rule: "Rule",
      slot: (n: number) => `Skill ${n}`,
      decorations: "Decoration slots",
    },
  },
  skills: {
    navLabel: "Skill pools",
    poolDescription: (category: string, code: string) => `${category} pool · code ${code}`,
    filterPlaceholder: "Filter skills…",
    filterLabel: "Filter skills",
    columns: {
      english: "English",
      japanese: "Japanese",
      chinese: "Traditional Chinese",
      level: "Lv",
      key: "Key",
    },
    empty: (query: string) => `No skills match "${query}".`,
  },
};

export type Messages = typeof en;
