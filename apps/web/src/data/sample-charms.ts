/**
 * SAMPLE DATA for the Phase 1 UI demo only. These ratings are placeholders, not community
 * verdicts. Phase 2 replaces this module with GET /api/v1/summary and /weapons/:id/tiers.
 *
 * Every combination below is checked against the real slot rules at load time.
 * Notes mirror the `charms.notes_*` columns, so they carry all three locales.
 */
import {
  computeSummary,
  validateCharm,
  type CharmValidationResult,
  type FocusTag,
  type SummaryResult,
  type Tier,
} from "@talisman-vault/shared";
import { charmRuleContext, weapons } from "./reference";

interface SampleCharm {
  id: string;
  rarityId: string;
  slot1SkillId: string;
  slot2SkillId: string | null;
  slot3SkillId: string | null;
  decorationPattern: string;
  focusTag: FocusTag;
  notesEn: string;
  notesJa: string;
  notesZhTw: string;
  /** Per-weapon ratings; weapons not listed are unrated. */
  tiers: Partial<Record<string, Tier>>;
}

export interface BoardCharm extends SampleCharm {
  summary: SummaryResult;
  validation: CharmValidationResult;
}

const samples: SampleCharm[] = [
  {
    id: "sample_01",
    rarityId: "r8",
    slot1SkillId: "w2_offensive_guard_2",
    slot2SkillId: "w1_attack_1",
    slot3SkillId: "a31_agitator_1",
    decorationPattern: "[W111]",
    focusTag: "current_meta",
    notesEn: "Guard-counter core for shield weapons.",
    notesJa: "ガード系武器向けの攻めの守勢コア。",
    notesZhTw: "盾類武器的攻擊守勢核心配置。",
    tiers: { lance: "S", gunlance: "A", sword_and_shield: "A", charge_blade: "A", hammer: "C" },
  },
  {
    id: "sample_02",
    rarityId: "r8",
    slot1SkillId: "w4_critical_boost_1",
    slot2SkillId: "w1_critical_eye_1",
    slot3SkillId: "w1_attack_1",
    decorationPattern: "[W11]",
    focusTag: "current_meta",
    notesEn: "Generic raw-crit package, strong across melee.",
    notesJa: "近接武器全般で強い攻撃・会心の汎用構成。",
    notesZhTw: "近戰通用的攻擊會心組合，泛用性高。",
    tiers: { great_sword: "A", long_sword: "A", dual_blades: "A", insect_glaive: "A", bow: "B" },
  },
  {
    id: "sample_03",
    rarityId: "r7",
    slot1SkillId: "w3_attack_3",
    slot2SkillId: "a31_weakness_exploit_1",
    slot3SkillId: null,
    decorationPattern: "[2]",
    focusTag: "current_meta",
    notesEn: "High attack with a weakness exploit point.",
    notesJa: "高い攻撃に弱点特効を添えた構成。",
    notesZhTw: "高攻擊並附帶弱點特效。",
    tiers: { hammer: "A", great_sword: "B", switch_axe: "C" },
  },
  {
    id: "sample_04",
    rarityId: "r6",
    slot1SkillId: "w2_critical_eye_2",
    slot2SkillId: "a31_burst_1",
    slot3SkillId: null,
    decorationPattern: "[21]",
    focusTag: "hybrid",
    notesEn: "Flexible filler for fast weapons.",
    notesJa: "手数の多い武器向けの使い勝手のよい穴埋め。",
    notesZhTw: "適合手數武器的彈性補位。",
    tiers: { dual_blades: "B", sword_and_shield: "B", insect_glaive: "B", hammer: "C" },
  },
  {
    id: "sample_05",
    rarityId: "r8",
    slot1SkillId: "w3_masters_touch_1",
    slot2SkillId: "a13_quick_sheathe_3",
    slot3SkillId: null,
    decorationPattern: "[W11]",
    focusTag: "ascendance_watch",
    notesEn: "Niche today; worth tracking for the expansion.",
    notesJa: "現環境では限定的。大型拡張に向けて要注目。",
    notesZhTw: "目前用途有限，值得關注資料片後的變化。",
    tiers: { great_sword: "B", long_sword: "C" },
  },
  {
    id: "sample_06",
    rarityId: "r5",
    slot1SkillId: "w1_crit_draw_1",
    slot2SkillId: "a31_latent_power_1",
    slot3SkillId: null,
    decorationPattern: "[3]",
    focusTag: "current_meta",
    notesEn: "Draw-attack starter with an open size-3 slot.",
    notesJa: "3スロ付きの抜刀構成の起点。",
    notesZhTw: "附三洞的拔刀流起手配置。",
    tiers: { great_sword: "A", long_sword: "C" },
  },
  {
    id: "sample_07",
    rarityId: "r7",
    slot1SkillId: "w2_artillery_2",
    slot2SkillId: "w1_load_shells_1",
    slot3SkillId: "a21_evade_window_2",
    decorationPattern: "[3]",
    focusTag: "current_meta",
    notesEn: "Shelling build enabler.",
    notesJa: "砲撃型ビルドの要。",
    notesZhTw: "砲擊流配裝的關鍵。",
    tiers: { gunlance: "S", charge_blade: "B" },
  },
  {
    id: "sample_08",
    rarityId: "r6",
    slot1SkillId: "w2_handicraft_2",
    slot2SkillId: "a12_flinch_free_2",
    slot3SkillId: "a12_divine_blessing_2",
    decorationPattern: "[11]",
    focusTag: "hybrid",
    notesEn: "Comfort skills only; safe to sell when box is full.",
    notesJa: "快適スキルのみ。BOXが埋まったら売却候補。",
    notesZhTw: "只有舒適技能，裝備箱滿了可優先賣掉。",
    tiers: { long_sword: "C", hammer: "C", bow: "C" },
  },
  {
    id: "sample_09",
    rarityId: "r8",
    slot1SkillId: "w3_critical_eye_3",
    slot2SkillId: "a12_flinch_free_2",
    slot3SkillId: "a11_divine_blessing_1",
    decorationPattern: "[W1]",
    focusTag: "hybrid",
    notesEn: "Solid crit with comfort extras.",
    notesJa: "会心に快適スキルが付いた堅実な一品。",
    notesZhTw: "穩定的會心配置，附帶舒適技能。",
    tiers: { hunting_horn: "B", lance: "B" },
  },
  {
    id: "sample_10",
    rarityId: "r5",
    slot1SkillId: "w1_focus_1",
    slot2SkillId: "a21_counterstrike_1",
    slot3SkillId: "a21_maximum_might_1",
    decorationPattern: "[21]",
    focusTag: "current_meta",
    notesEn: "Charge-focused utility, broadly usable.",
    notesJa: "溜め系に便利で幅広く使える。",
    notesZhTw: "適合蓄力武器，泛用性廣。",
    tiers: { charge_blade: "B", switch_axe: "B", bow: "B", light_bowgun: "B" },
  },
];

export const boardCharms: BoardCharm[] = samples.map((charm) => ({
  ...charm,
  summary: computeSummary(weapons.map((w) => charm.tiers[w.id])),
  validation: validateCharm(charm, charmRuleContext),
}));
