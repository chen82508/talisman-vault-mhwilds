import type { Messages } from "./en";

/** Japanese UI strings (UI translation file: non-English text is allowed here). */
export const ja: Messages = {
  meta: {
    siteTitle: "護石ティア表・総合ボード｜Talisman Vault",
    pageTitle: (view) => `${view}｜護石ティア表・総合ボード`,
    description: "モンスターハンターワイルズの鑑定護石ティア表・総合ボード。",
  },
  app: {
    brandName: "護石ティア表",
    brandGame: "モンハンワイルズ",
    homeLabel: "護石ティア表のトップへ",
    tagline: "鑑定護石のうち、装備BOXに残すべきものを見極めましょう。",
    languageLabel: "表示言語",
    mainNav: "メインナビゲーション",
    footerBuild: "Demo v1・フェーズ1 プレビュー",
    footerDisclaimer: "非公式のファンプロジェクトです。株式会社カプコンとは関係ありません。",
  },
  views: {
    overview: "概要",
    boards: "ティアボード",
    rules: "スキル抽選テーブル",
    skills: "スキルグループ",
  },
  tiers: {
    unrated: "未評価",
    all: "すべて",
  },
  categories: {
    weapon: "武器スキル",
    armor_1: "防具スキル・1スロ",
    armor_2: "防具スキル・2スロ",
    armor_3: "防具スキル・3スロ",
  },
  decorationSlots: {
    weapon: (size) => `武器スロット Lv${size}`,
    armor: (size) => `防具スロット Lv${size}`,
  },
  promotionReasons: {
    weapon_s: "S評価の武器あり",
    multi_a_3plus: "A評価が3武器以上",
    weapon_a: "A評価の武器あり",
    multi_b_3plus: "B評価が3武器以上",
    weapon_b: "B評価の武器あり",
    all_c: "すべてC・未評価",
  },
  overview: {
    stats: {
      rarities: "レア度",
      raritiesHint: "R5〜R8",
      skillPools: "スキルグループ",
      skillPoolsHint: "武器4・防具6",
      skills: "スキル",
      skillsHint: "レベル別",
      rollPatterns: "抽選パターン",
      rollPatternsHint: "有効なスキルグループの組み合わせ",
      weaponBoards: "武器ボード",
      weaponBoardsHint: "＋総合ボード",
    },
    dropRates: {
      title: "鑑定護石の排出率",
      description: "レア度ごとの排出割合です。",
    },
    summaryRules: {
      title: "総合ボードの判定ルール",
      description:
        "14武器の評価から第15の総合ボードを算出します。上から順に判定し、最初に該当したものを採用します。",
      S: "いずれかの武器でS、または3武器以上でA",
      A: "いずれかの武器でA、または3武器以上でB",
      B: "1武器以上でB",
      C: "全武器がC、または未評価",
    },
    distribution: {
      title: "サンプルボードの分布",
      description: "デモ用護石の総合ティアです。",
    },
    progress: {
      title: "Demo v1 の進捗",
      phase: (n, label) => `フェーズ${n}・${label}`,
      phases: [
        { label: "基盤構築", detail: "モノレポ・スキーマ・シード・共通ロジック" },
        { label: "ルール＆ボードAPI", detail: "参照データ・護石判定・ティア" },
        { label: "ボード画面のAPI連携", detail: "実データ表示・BOX容量フィルター" },
      ],
    },
  },
  boards: {
    navLabel: "ボード",
    summaryBoard: "総合ボード",
    summaryBoardTitle: "武器横断の総合ボード",
    weaponsHeading: "武器",
    weaponBoardTitle: (weapon) => `${weapon}のボード`,
    sampleBadge: "サンプル",
    sampleNotice: "UIデモ用の仮評価です。実際の評価はフェーズ2以降に反映されます。",
    boxSpace: "BOX容量",
    boxFilterLabel: "装備BOXフィルター",
    columns: {
      tier: "ティア",
      rarity: "レア度",
      skills: "スキル",
      slots: "装飾品スロット",
      weapons: "14武器",
      note: "メモ",
      reason: "判定理由",
    },
    failsRuleCheck: "ルール不適合",
    empty: (tiers) => `このボードには ${tiers} の護石がまだありません。`,
    showing: (shown, total) => `${total}件中 ${shown}件を表示`,
    weaponTierTooltip: (weapon, tier) => `${weapon}：${tier}`,
  },
  rules: {
    title: "護石のスキル抽選テーブル",
    description:
      "レア度ごとに、各スキル枠がどのスキルグループから抽選されるかと、同時に付く装飾品スロットの組み合わせです。",
    rarityLabel: "レア度",
    dropRate: (percent) => `排出率 ${percent}%`,
    combinations: (count) => `全${count}通り`,
    columns: {
      rule: "ルール",
      slot: (n) => `スキル枠${n}`,
      decorations: "装飾品スロット",
    },
  },
  skills: {
    navLabel: "スキルグループ",
    poolDescription: (category, code) => `${category}・コード ${code}`,
    filterPlaceholder: "スキルを検索…",
    filterLabel: "スキルを検索",
    columns: {
      english: "英語",
      japanese: "日本語",
      chinese: "繁体字中国語",
      level: "Lv",
      key: "キー",
    },
    empty: (query) => `「${query}」に一致するスキルはありません。`,
  },
};
