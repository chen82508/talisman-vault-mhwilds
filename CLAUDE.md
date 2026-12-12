# CLAUDE.md

Guidance for Claude (and human contributors) working in this repository.

## Project

**Talisman Vault (MHWilds)** — package scope `@talisman-vault/mhwilds`.
A low-cost, multilingual (zh-TW / ja / en) talisman evaluation and community platform for
*Monster Hunter Wilds*: 14 per-weapon S/A/B/C tier boards, a 15th cross-weapon summary board,
an equipment-box space filter, and Discord-authenticated nominations, votes, and comments.

Current status: **pre-Phase 1** (specs only, no code yet).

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
language), and Claude may reply in that language. Anything written *into the repository*
still follows the rules above.

## Repository Rules

- `/references/` holds private planning material (e.g. the original proposal). It is listed
  in `.gitignore` and must **never** be committed, copied into tracked files verbatim, or
  linked from tracked docs. Translate/summarize into `docs/` in English if something there
  needs to be shared.
- Never commit secrets. Discord OAuth credentials go in `.dev.vars` / `.env` (ignored);
  only `.env.example` is tracked.

## Source-of-Truth Specs

Read these before implementing anything; do not invent conflicting table, column, or
endpoint names.

| Topic | File |
| --- | --- |
| D1 schema (11 tables, Drizzle) | `docs/d1_database_schema_drizzle_orm.md` |
| REST API contract (`/api/v1`) | `docs/rest_api_endpoints_reference.md` |
| Seed data (`base-v1`: R5–R8, 10 skill pools, 14 weapons) | `docs/mhwilds_base_game_seed_data.md` |
| Target repo layout & collaboration flow | `docs/repository_structure_claude_guide.md` |

## Architecture (target)

pnpm workspaces monorepo, TypeScript everywhere (strict mode).

- `packages/shared` — DTO types, Zod schemas, and **pure** cross-weapon summary logic.
  Shared by API, web, and the future mobile app.
- `packages/db` — Drizzle schema for Cloudflare D1 (SQLite), migrations, idempotent seed runner,
  `seeds/mhwilds-base-v1.json`.
- `apps/api` — Cloudflare Workers + Hono, base path `/api/v1`, `Cache-Control` on read-heavy
  endpoints, standard error envelope `{ error: { code, message, details } }`.
- `apps/web` — Cloudflare Pages UI (`SlotBadge`, `TierBoard`, `SummaryBoard`, `VotePanel`,
  `CommentThread`).
- `scripts/` — seed verification / normalization tools.

Constraints:

- Business logic lives in `packages/shared` or `apps/api`, never in web UI components.
- Every ruleset-scoped row carries `rulesetVersion` (`base-v1` now; `ascendance-v2` later).
  Never hard-code base-game assumptions in a way that blocks a second ruleset.
- Keep D1 reads/writes low: normalized lookups, explicit indexes, precomputed
  `cross_weapon_summary` cache.

## Core Domain Rules

**Cross-weapon summary tier** (recomputed whenever any weapon tier for a charm changes):

| Tier | Condition | Reason code |
| --- | --- | --- |
| S | any weapon is `S`, **or** ≥ 3 weapons are `A` | `weapon_s` / `multi_a_3plus` |
| A | any weapon is `A`, **or** ≥ 3 weapons are `B` | `weapon_a` / `multi_b_3plus` |
| B | at least one weapon is `B` | `weapon_b` |
| C | all weapons `C` or unrated | `all_c` |

Evaluate top-down; the first matching row wins.

**Roles:** `member` (nominate, vote, comment) · `squad_lead` and `admin` (set official weapon
tiers) · `admin` (trigger full summary recalculation).

## Delivery Phases (Demo v1)

1. Scaffold monorepo + `packages/db` + `packages/shared` + seed runner.
2. `apps/api`: rules, charm validation, weapon tier read/write, summary recalculation.
3. Discord OAuth2 + roles, nominations, votes, comments.
4. `apps/web`: slot badges, 14 weapon tabs + summary board, box-space filter, vote/comment UI.

Build one vertical slice at a time.

## Commands

_To be added once the monorepo is scaffolded (Phase 1)._
