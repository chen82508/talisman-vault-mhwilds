# CLAUDE.md

Guidance for Claude (and human contributors) working in this repository.

## Project

**Talisman Vault (MHWilds)** — package scope `@talisman-vault/mhwilds`.
A low-cost, multilingual (zh-TW / ja / en) talisman evaluation and community platform for
_Monster Hunter Wilds_: 14 per-weapon S/A/B/C tier boards, a 15th cross-weapon summary board,
an equipment-box space filter, and (from MVP) Discord-authenticated nominations, votes, and
comments.

Current status: **Phase 1 complete** (monorepo, schema, seed pipeline, shared logic, API health
route, localized static web preview). Next: Phase 2 (rules & boards API).

**Demo v1 has no Discord integration and no login.** Do not add OAuth, sessions, or
user-facing auth flows until the MVP stage. The `users`, `charm_votes`, and `charm_comments`
tables and their Zod schemas exist for forward compatibility only.

## Language Policy (mandatory)

This project is built for cross-border collaboration with fellow hunters. English is the
working language of the repository.

**Must be written in English:**

- All source code: identifiers, file and directory names, comments, JSDoc, log messages,
  error codes and developer-facing error messages.
- All documentation files: `README.md`, `CLAUDE.md`, `SKILL.md`, everything under `docs/`,
  ADRs, code-level TODOs.
- Git commit messages, branch names, PR titles and descriptions, issue titles and bodies.
- Config files, scripts, test names and test descriptions.
- Database table/column names, API paths, JSON keys, enum values.

**Allowed to be non-English (localized content only):**

- Localized game data fields in seed data and the database, e.g. `nameZhTw`, `nameJa`
  (skill names, talisman names, weapon names), and data-level notes copied from upstream
  sources (e.g. the seed `updateNote`).
- User-facing UI translation files (i18n locale bundles for `zh-TW` and `ja`).
- Test fixtures that intentionally exercise localized strings.

When non-English text appears, it must live in a clearly localized field or locale file —
never inline in logic, comments, or identifiers.

**Conversation vs. artifacts:** the user may talk to Claude in Traditional Chinese (or any
language), and Claude may reply in that language. Anything written _into the repository_
still follows the rules above.

## Repository Rules

- `/references/` holds private planning material (e.g. the original proposal). It is listed
  in `.gitignore` and must **never** be committed, copied into tracked files verbatim, or
  linked from tracked docs. Translate/summarize into `docs/` in English if something there
  needs to be shared.
- Never commit secrets. Worker secrets (e.g. MVP Discord OAuth credentials) go in
  `apps/api/.dev.vars` (ignored); only `.env.example` is tracked.
- **Branch flow:** `main` and `development` are protected; never commit to them directly.
  Cut every feature branch from `development` and open its PR against `development`
  (`gh pr create --base development`), even if a tool suggests `main`. `main` only receives
  merges from `development` after the changes are verified there, and only on the
  maintainer's request.

## Source-of-Truth Specs

Read these before implementing anything; do not invent conflicting table, column, or
endpoint names.

| Topic                                                    | File                                        |
| -------------------------------------------------------- | ------------------------------------------- |
| D1 schema (11 tables, Drizzle)                           | `docs/d1_database_schema_drizzle_orm.md`    |
| REST API contract (`/api/v1`)                            | `docs/rest_api_endpoints_reference.md`      |
| Seed data (`base-v1`: R5–R8, 10 skill pools, 14 weapons) | `docs/mhwilds_base_game_seed_data.md`       |
| Target repo layout & collaboration flow                  | `docs/repository_structure_claude_guide.md` |

## Architecture

pnpm workspaces monorepo, TypeScript everywhere (strict, `noUncheckedIndexedAccess`).

| Package           | Purpose                                                                             |
| ----------------- | ----------------------------------------------------------------------------------- |
| `packages/shared` | Constants, DTO types, Zod schemas, pure summary-tier and charm-validation logic     |
| `packages/db`     | Drizzle schema, generated migrations, seed JSON, seed validation and SQL generator  |
| `apps/api`        | Cloudflare Workers + Hono under `/api/v1`, D1 binding `DB`, standard error envelope |
| `apps/web`        | Vite + React + Tailwind CSS v4 UI for Cloudflare Pages                              |

Key files:

- `packages/shared/src/summary-rules.ts` — `computeSummary`, box-space modes. The only place
  the 15th-board formula is implemented.
- `packages/shared/src/charm-rules.ts` — `validateCharm`, `buildSignatureKey`,
  `parseDecorationPattern`.
- `packages/db/src/schema.ts` — mirrors `docs/d1_database_schema_drizzle_orm.md`; keep in sync.
- `packages/db/src/seed/` — `seed-schema.ts` (Zod + cross-reference checks), `dataset.ts`
  (typed `baseV1Seed` and DTO mappers), `seed-sql.ts` (idempotent upsert SQL).
- `apps/api/src/app.ts` — Hono app, CORS, `notFound`/`onError` envelope; routes in `src/routes/`.
- `apps/web/src/i18n/` — `messages/en.ts` defines the `Messages` shape; `ja.ts` and
  `zh-TW.ts` must implement it. `locale.tsx` provides `useLocale()`.
- `apps/web/src/data/` — **temporary** Phase 1 data sources (seed-backed reference data and
  clearly labeled sample charms). Replace with a typed API client in Phase 2; the shapes
  already match the endpoint DTOs.

Constraints:

- Business logic lives in `packages/shared` or `apps/api`, never in web UI components.
- Every ruleset-scoped row carries `rulesetVersion` (`base-v1` now; `ascendance-v2` later).
  Never hard-code base-game assumptions in a way that blocks a second ruleset.
- Keep D1 reads/writes low: normalized lookups, explicit indexes, precomputed
  `cross_weapon_summary` cache.
- Workspace packages export TypeScript source directly (`"exports": "./src/index.ts"`);
  there is no package build step. Vite and Wrangler bundle them.
- Timestamps are Unix epoch **seconds**.

## Conventions

- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite`; theme tokens live in
  `apps/web/src/index.css` (`@theme`). No other CSS framework. Visual direction for the demo
  is a minimal, data-dense dashboard: neutral zinc surfaces, one accent per tier
  (S amber, A violet, B sky, C zinc), `tabular-nums` for figures.
- **Shared UI primitives** are in `apps/web/src/components/ui.tsx` (`Card`, `StatTile`,
  `TierBadge`, `SegmentedControl`, `Pill`). Reuse them before adding new ones.
- **Localization (web):**
  - Supported locales: `ja` (default for first-time visitors), `zh-TW`, `en`. The choice is
    stored in `localStorage` (`talisman-vault.locale`).
  - Never hard-code UI text in components. Add the key to `messages/en.ts` first; TypeScript
    then requires it in `ja.ts` and `zh-TW.ts`. Strings with values are functions, so each
    language controls its own word order.
  - Translate for the locale's gaming culture, not word for word: use the in-game and
    community terms already established in `ja.ts` / `zh-TW.ts` (talisman, equipment box,
    decoration slot sizes) and each language's native punctuation.
  - Game data names come from the data itself via `useLocale().name(record)`; localized notes
    use the `*En` / `*Ja` / `*ZhTw` fields.
  - The document `<title>` (`meta.pageTitle`), `<html lang>`, and meta description follow the
    locale. `index.html` placeholders (`%APP_TITLE%`, etc.) are filled from the default
    locale's bundle at build time by a Vite plugin.
  - `<html lang>` drives locale-specific font stacks in `index.css` so Japanese and Chinese
    Han glyphs render in the correct regional forms.
  - API identifiers shown to users (e.g. promotion reason codes) stay untranslated; show a
    localized label next to or instead of them.
- **Tests:** Vitest, colocated as `*.test.ts`. Domain logic changes in `packages/shared` must
  come with tests.
- **Formatting:** Prettier (`pnpm format`). `docs/` and generated files are excluded.
- **Dependencies with install scripts** must be approved in `pnpm-workspace.yaml`
  (`allowBuilds`); currently only `esbuild` and `workerd`.
- **Schema changes:** edit `schema.ts`, run `pnpm db:generate --name <change>`, commit the
  migration. Never edit an applied migration.
- **Seed changes:** edit `packages/db/seeds/mhwilds-*.json`; `pnpm test` validates it.

## Core Domain Rules

**Cross-weapon summary tier** (recomputed whenever any weapon tier for a charm changes):

| Tier | Condition                                     | Reason code                  |
| ---- | --------------------------------------------- | ---------------------------- |
| S    | any weapon is `S`, **or** ≥ 3 weapons are `A` | `weapon_s` / `multi_a_3plus` |
| A    | any weapon is `A`, **or** ≥ 3 weapons are `B` | `weapon_a` / `multi_b_3plus` |
| B    | at least one weapon is `B`                    | `weapon_b`                   |
| C    | all weapons `C` or unrated                    | `all_c`                      |

Evaluate top-down; the first matching row wins.

**Terminology — two different "slots"** (keep them distinct in code and UI copy):

- **Skill pool size:** the decoration size of the skills in a pool. Weapon and armor pools are
  both named by it: category, size, index (code `weapon-2-1`; localized names follow the same pattern).
- **Decoration slots:** the slots on the talisman itself (`decorationPattern`, e.g. `[W111]`).
  UI copy always calls these "decoration slots", never just "slots".

**Roles:** `member` (nominate, vote, comment) · `squad_lead` and `admin` (set official weapon
tiers) · `admin` (trigger full summary recalculation).

## Delivery Phases

**Demo v1** (no login, no Discord):

1. Scaffold monorepo + `packages/db` + `packages/shared` + seed runner. ✅
2. `apps/api`: rules, charm validation, weapon tier reads, summary computation.
3. `apps/web`: replace sample data with the API; live boards and box-space filter.

**MVP** (after Demo v1): Discord OAuth2 + roles, nominations, votes, comments, and
role-protected tier writes.

Build one vertical slice at a time.

## Commands

Run from the repository root.

```bash
pnpm install          # install all workspaces
pnpm dev              # API (http://localhost:8787) + web (http://localhost:5173)
pnpm typecheck        # tsc across all packages
pnpm test             # Vitest across all packages
pnpm build            # web production build + Worker dry-run bundle
pnpm format           # Prettier

pnpm db:generate      # Drizzle migration from schema changes
pnpm db:migrate       # apply migrations to local D1
pnpm db:seed          # regenerate seed SQL and upsert it into local D1 (idempotent)
pnpm db:reset         # wipe local D1, then migrate and seed

pnpm cf:login         # authorize Wrangler with Cloudflare (once per machine)
pnpm deploy:web       # build and upload apps/web to Cloudflare Pages
```

Deployment: Demo v1 ships only the static web app to Cloudflare Pages (project
`talisman-vault`, config in `apps/web/wrangler.jsonc`). `main` deploys to production; other
branches get preview URLs. The API Worker and remote D1 are not deployed until Phase 2.
Never run a deploy without the user's explicit request.

Single package: `pnpm --filter @talisman-vault/<shared|db|api|web> <script>`.

## Open Questions

Resolve with the team before implementing the related phase; do not guess silently.

- **Entering official tiers without login (Demo v1):** recommended approach is a curated,
  version-controlled tier seed file (e.g. `packages/db/seeds/tiers-base-v1.json`) loaded by
  `pnpm db:seed`, with `cross_weapon_summary` computed during seeding. Confirm before Phase 2.
- **Summary recalculation role (MVP):** the API spec allows `squad_lead` or `admin`; the original
  proposal says `admin` only.
- **One vote per member:** `charm_votes` has no unique constraint on
  (`charm_id`, `weapon_id`, `user_id`). Decide before MVP (note: SQLite treats `NULL`
  `weapon_id` values as distinct in unique indexes).
- **Votes vs. official tiers:** how community votes inform `weapon_charm_tiers` is undefined.
- **Decoration slots in ratings (squad lead feedback):** proposal to rate only rarity + skill
  combination and show decoration slots as a per-rarity theoretical maximum for reference.
  Before changing `buildSignatureKey`, ratings, or the boards UI, confirm: (1) theoretical
  maximum per rarity or per skill combination, (2) how to rank non-comparable patterns such
  as `[3]` vs `[21]`, (3) whether ratings target skill combinations or individual skills.
- **Spec file names:** `docs/` file names differ from those listed in
  `docs/repository_structure_claude_guide.md`, and `tier-and-summary-rules.md` does not exist.
