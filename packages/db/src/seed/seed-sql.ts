import type { SeedDataset } from "./seed-schema";

type SqlValue = string | number | null;

function sqlLiteral(value: SqlValue): string {
  if (value === null) return "NULL";
  if (typeof value === "number") return String(value);
  return `'${value.replaceAll("'", "''")}'`;
}

/**
 * Build an idempotent upsert statement.
 * Columns listed in `insertOnly` are written on first insert but never overwritten.
 */
function upsert(
  table: string,
  rows: Record<string, SqlValue>[],
  insertOnly: string[] = [],
): string {
  const first = rows[0];
  if (!first) return "";
  const columns = Object.keys(first);
  const values = rows
    .map((row) => `  (${columns.map((c) => sqlLiteral(row[c] ?? null)).join(", ")})`)
    .join(",\n");
  const updates = columns
    .filter((c) => c !== "id" && !insertOnly.includes(c))
    .map((c) => `${c} = excluded.${c}`)
    .join(", ");
  return `INSERT INTO ${table} (${columns.join(", ")}) VALUES\n${values}\nON CONFLICT(id) DO UPDATE SET ${updates};\n`;
}

/**
 * Convert a seed dataset into idempotent SQL for D1 / SQLite.
 * Re-running the output updates existing rows instead of duplicating them.
 * Rows removed from the dataset are not deleted.
 */
export function buildSeedSql(seed: SeedDataset, now: number): string {
  const statements = [
    `-- Generated from mhwilds-${seed.rulesetVersion}.json. Do not edit by hand.`,
    `-- Rebuild with: pnpm db:seed:sql`,
    "",
    upsert(
      "rulesets",
      seed.rulesets.map((r) => ({
        id: r.id,
        ruleset_version: r.rulesetVersion,
        rarity_code: r.rarityCode,
        drop_rate_percent: r.dropRatePercent,
        name_en: r.nameEn,
        name_ja: r.nameJa,
        name_zh_tw: r.nameZhTw,
        sort_order: r.sortOrder,
        created_at: now,
      })),
      ["created_at"],
    ),
    upsert(
      "skill_groups",
      seed.skillGroups.map((g) => ({
        id: g.id,
        ruleset_version: g.rulesetVersion,
        code: g.code,
        name_en: g.nameEn,
        name_ja: g.nameJa,
        name_zh_tw: g.nameZhTw,
        slot_category: g.slotCategory,
        sort_order: g.sortOrder,
      })),
    ),
    upsert(
      "skills",
      seed.skillGroups.flatMap((g) =>
        g.skills.map((s, index) => ({
          id: s.id,
          group_id: g.id,
          skill_key: s.skillKey,
          level: s.level,
          name_en: s.nameEn,
          name_ja: s.nameJa,
          name_zh_tw: s.nameZhTw,
          sort_order: index + 1,
        })),
      ),
    ),
    upsert(
      "talisman_slot_rules",
      seed.slotRules.map((r) => ({
        id: r.id,
        ruleset_id: r.rarityId,
        slot_1_group_id: r.slot1GroupId,
        slot_2_group_id: r.slot2GroupId,
        slot_3_group_id: r.slot3GroupId,
        valid_decorations_json: JSON.stringify(r.validDecorations),
        sort_order: r.sortOrder,
      })),
    ),
    upsert(
      "weapons",
      seed.weapons.map((w) => ({
        id: w.id,
        slug: w.slug,
        name_en: w.nameEn,
        name_ja: w.nameJa,
        name_zh_tw: w.nameZhTw,
        sort_order: w.sortOrder,
      })),
    ),
  ];
  return statements.join("\n");
}
