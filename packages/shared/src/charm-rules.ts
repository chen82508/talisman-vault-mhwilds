import type { CharmSkillSlots, CharmValidationResult, SlotRuleDto } from "./types";

/** A talisman to check against the slot rules. */
export interface CharmCandidate extends CharmSkillSlots {
  /** Optional: when omitted, every rarity's rules are considered. */
  rarityId?: string | null;
  /** Optional: when omitted, only skill pools are checked. */
  decorationPattern?: string | null;
}

/** Reference data needed to validate a charm. */
export interface CharmRuleContext {
  slotRules: readonly SlotRuleDto[];
  /** Maps each skill id to the id of the skill group (pool) it belongs to. */
  skillGroupIdBySkillId: ReadonlyMap<string, string>;
}

function slotMatches(skillId: string | null, groupId: string | null, ctx: CharmRuleContext) {
  if (groupId === null) return skillId === null;
  if (skillId === null) return false;
  return ctx.skillGroupIdBySkillId.get(skillId) === groupId;
}

/**
 * Check whether a charm's skills (in slot order) and decoration pattern are legal
 * under at least one slot rule.
 */
export function validateCharm(
  candidate: CharmCandidate,
  ctx: CharmRuleContext,
): CharmValidationResult {
  const warnings: string[] = [];
  const slots = [candidate.slot1SkillId, candidate.slot2SkillId, candidate.slot3SkillId] as const;

  if (slots[0] === null) {
    return { valid: false, matchedRuleIds: [], warnings: ["Slot 1 skill is required."] };
  }

  const unknown = slots.filter(
    (id): id is string => id !== null && !ctx.skillGroupIdBySkillId.has(id),
  );
  if (unknown.length > 0) {
    return {
      valid: false,
      matchedRuleIds: [],
      warnings: unknown.map((id) => `Unknown skill id: ${id}`),
    };
  }

  const rarityId = candidate.rarityId ?? null;
  const rules = rarityId ? ctx.slotRules.filter((r) => r.rarityId === rarityId) : ctx.slotRules;
  if (rarityId && rules.length === 0) {
    return { valid: false, matchedRuleIds: [], warnings: [`Unknown rarity id: ${rarityId}`] };
  }

  const skillMatches = rules.filter(
    (r) =>
      slotMatches(slots[0], r.slot1GroupId, ctx) &&
      slotMatches(slots[1], r.slot2GroupId, ctx) &&
      slotMatches(slots[2], r.slot3GroupId, ctx),
  );

  if (skillMatches.length === 0) {
    warnings.push("No slot rule allows this skill pool combination in this slot order.");
    return { valid: false, matchedRuleIds: [], warnings };
  }

  const pattern = candidate.decorationPattern ?? null;
  if (pattern === null) {
    warnings.push("Decoration pattern not provided; only skill pools were checked.");
    return { valid: true, matchedRuleIds: skillMatches.map((r) => r.id), warnings };
  }

  const fullMatches = skillMatches.filter((r) => r.validDecorations.includes(pattern));
  if (fullMatches.length === 0) {
    const allowed = [...new Set(skillMatches.flatMap((r) => r.validDecorations))];
    warnings.push(
      `Decoration pattern ${pattern} is not allowed for this combination. Allowed: ${allowed.join(", ")}.`,
    );
    return { valid: false, matchedRuleIds: [], warnings };
  }

  return { valid: true, matchedRuleIds: fullMatches.map((r) => r.id), warnings };
}

/**
 * Deterministic deduplication key for a charm (stored as `charms.signature_key`).
 * Example: "base-v1|r8|w2_offensive_guard_2|w1_attack_1|a31_agitator_1|[W111]"
 */
export function buildSignatureKey(rulesetVersion: string, candidate: CharmCandidate): string {
  const part = (value: string | null | undefined) => value ?? "-";
  return [
    rulesetVersion,
    part(candidate.rarityId),
    part(candidate.slot1SkillId),
    part(candidate.slot2SkillId),
    part(candidate.slot3SkillId),
    part(candidate.decorationPattern),
  ].join("|");
}

/**
 * Split a decoration pattern into individual slot tokens for badge rendering.
 * "[W111]" -> ["W1", "1", "1"], "[21]" -> ["2", "1"], "[3]" -> ["3"].
 * Returns an empty array for malformed input.
 */
export function parseDecorationPattern(pattern: string): string[] {
  const match = /^\[(W?)(\d+)\]$/.exec(pattern);
  if (!match) return [];
  const [, weaponPrefix = "", digits = ""] = match;
  const tokens = digits.split("");
  if (weaponPrefix && tokens.length > 0) tokens[0] = `W${tokens[0]}`;
  return tokens;
}
