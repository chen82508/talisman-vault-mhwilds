/**
 * CLI: validate seed JSON files and write idempotent SQL to seeds/generated/.
 * Usage: pnpm db:seed:sql
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSeedDataset } from "./dataset";
import { buildSeedSql } from "./seed-sql";

const seedsDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../seeds");
const outDir = join(seedsDir, "generated");
mkdirSync(outDir, { recursive: true });

const files = readdirSync(seedsDir).filter((f) => /^mhwilds-.+\.json$/.test(f));
if (files.length === 0) throw new Error(`No seed files found in ${seedsDir}`);

const now = Math.floor(Date.now() / 1000);
for (const file of files) {
  const seed = parseSeedDataset(JSON.parse(readFileSync(join(seedsDir, file), "utf8")));
  const outFile = join(outDir, file.replace(/\.json$/, ".sql"));
  writeFileSync(outFile, buildSeedSql(seed, now));
  const skillCount = seed.skillGroups.reduce((n, g) => n + g.skills.length, 0);
  console.log(
    `${file} -> generated/${file.replace(/\.json$/, ".sql")} ` +
      `(${seed.rulesets.length} rulesets, ${seed.skillGroups.length} skill groups, ` +
      `${skillCount} skills, ${seed.slotRules.length} slot rules, ${seed.weapons.length} weapons)`,
  );
}
