# Talisman Vault (MHWilds)

> A low-cost, multilingual talisman evaluation and community board for _Monster Hunter Wilds_.

**Package scope:** `@talisman-vault/mhwilds` · **Languages:** English / Traditional Chinese / Japanese · **Ruleset:** `base-v1`

Appraised talismans (R5–R8) pile up fast, and equipment box space is limited. Talisman Vault helps
hunters decide what to keep by combining **14 per-weapon tier boards (S / A / B / C)** with a
**15th cross-weapon summary board**. Discord-authenticated nominations, votes, and discussion
follow in the MVP.

---

## Table of Contents

- [Project Status](#project-status)
- [Features](#features)
- [Architecture](#architecture)
- [Repository Layout](#repository-layout)
- [Getting Started](#getting-started)
- [Database & Seed Workflow](#database--seed-workflow)
- [Deployment](#deployment)
- [API Overview](#api-overview)
- [Data Model Overview](#data-model-overview)
- [Domain Rules](#domain-rules)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License & Disclaimer](#license--disclaimer)

---

## Project Status

| Stage                | Scope                                                                  | Status         |
| -------------------- | ---------------------------------------------------------------------- | -------------- |
| **Demo v1**          | Base-game rules, 14 weapon boards, summary board — no login required   | 🚧 In progress |
| **MVP**              | Discord sign-in, community voting & comments (see [Roadmap](#roadmap)) | ⏳ Planned     |
| **Production**       | Stable public release, observability, mobile client                    | ⏳ Planned     |
| **DLC — Ascendance** | `ascendance-v2` ruleset alongside `base-v1`                            | ⏳ Reserved    |

### Demo v1 milestones

- [x] **Phase 1 — Foundation:** monorepo scaffold, `packages/db` (11-table schema + idempotent seed), `packages/shared` (types, Zod schemas, summary logic), API health route, static web preview
- [ ] **Phase 2 — Rules & Boards API:** rule lookups, charm validation, weapon tier reads, summary computation
- [ ] **Phase 3 — Live Web Boards:** replace sample data with the API, 14 weapon tabs + summary board, box-space filter

> Demo v1 runs without any login. Discord OAuth2, roles, nominations, votes, and comments
> are scheduled for the [MVP](#roadmap).

> Update this checklist as each phase lands. Sections below marked **(planned)** describe the
> target design and will be replaced with verified instructions once implemented.

### What works today (Phase 1)

- Local D1 database with all 11 tables, seeded with the full `base-v1` dataset
  (4 rarities, 10 skill pools, 277 skills, 29 slot rules, 14 weapons).
- `GET /api/v1/health` reporting Worker and D1 status.
- Shared, tested domain logic: summary-tier computation, charm rule validation, signature keys.
- Web preview with four views — Overview, Tier boards, Skill roll table, Skill pools — fully
  localized in Japanese (default), Traditional Chinese, and English, including the page title.
  Tier boards use **labeled sample ratings** until the Phase 2 API is available.

---

## Features

### Demo v1 scope

- **Ruleset data (`base-v1`)** — R5–R8 rarities with drop rates, 10 skill pools
  (4 weapon, 3 armor-1, 2 armor-2, 1 armor-3), and per-rarity slot/decoration rules.
- **Charm validation** — checks that a rarity, skill combination, and decoration slot layout
  are legal before a charm is accepted.
- **14 weapon tier boards** — S / A / B / C rating with notes for each weapon type.
- **15th cross-weapon summary board** — precomputed and cached; recalculated whenever a weapon
  tier changes.
- **Equipment box filter** — view only `S`, `S+A`, or `S+A+B` to match available box space.
- **Multilingual** — Japanese (default), Traditional Chinese, and English for both the UI and
  every rule, skill, and weapon name, using each community's own game terminology.
- **No account needed** — the demo is read-only and runs without any sign-in.

### Out of scope for Demo v1

- Discord sign-in, roles, nominations, votes, and comments (MVP)
- Mobile app client (API is designed to support it later)
- Ascendance expansion data
- Automated vote-to-tier promotion (official tiers are set by `squad_lead` / `admin`)

---

## Architecture

```text
┌──────────────────────┐        ┌──────────────────────────┐        ┌──────────────────┐
│  apps/web            │  HTTPS │  apps/api                │  SQL   │  Cloudflare D1   │
│  Cloudflare Pages    │ ─────▶ │  Cloudflare Workers+Hono │ ─────▶ │  (SQLite)        │
│                      │        │  /api/v1                 │        │  via Drizzle ORM │
└──────────────────────┘        └──────────────────────────┘        └──────────────────┘
          │                                  │
          └────────── packages/shared ───────┘   (types, Zod schemas, summary logic)
                                             │
                                     Discord OAuth2 (MVP)
```

| Layer    | Technology                           | Notes                                                     |
| -------- | ------------------------------------ | --------------------------------------------------------- |
| Monorepo | pnpm workspaces, TypeScript (strict) | Single language across all packages                       |
| Web      | Vite + React + Tailwind CSS v4       | Cloudflare Pages; typed i18n bundles (ja / zh-TW / en)    |
| API      | Cloudflare Workers + Hono            | Stateless REST, `Cache-Control` on read-heavy endpoints   |
| Database | Cloudflare D1 + Drizzle ORM          | Normalized tables, explicit indexes, cached summary table |
| Shared   | TypeScript + Zod                     | DTOs, validators, pure summary-tier functions             |
| Auth     | Discord OAuth2 (MVP)                 | Roles: `member`, `squad_lead`, `admin`; not in Demo v1    |

**Design principles**

1. **Low running cost** — edge caching and a precomputed summary table keep D1 reads and writes low.
2. **One API for every client** — web today, mobile later; shared logic lives in `packages/shared`.
3. **Base game first, DLC-ready** — every ruleset-scoped record carries `rulesetVersion`.

---

## Repository Layout

```text
talisman-vault-mhwilds/
├── CLAUDE.md                     # Collaboration rules (language policy, conventions, commands)
├── README.md                     # This file
├── package.json                  # Root workspace scripts
├── pnpm-workspace.yaml           # Workspaces + approved install scripts
├── tsconfig.base.json            # Shared strict compiler options
├── .env.example                  # Environment variable template
├── docs/                         # English specs (schema, API contract, seed data)
├── packages/
│   ├── shared/src/
│   │   ├── constants.ts          # Tiers, roles, focus tags, box modes, locales
│   │   ├── types.ts              # DTOs shared by API, web, and future mobile app
│   │   ├── schemas.ts            # Zod request/query validation
│   │   ├── summary-rules.ts      # 15th summary board computation
│   │   └── charm-rules.ts        # Slot rule validation, signature keys, slot parsing
│   └── db/
│       ├── drizzle.config.ts
│       ├── migrations/           # Generated SQL migrations for D1
│       ├── seeds/
│       │   └── mhwilds-base-v1.json
│       └── src/
│           ├── schema.ts         # 11 Drizzle tables
│           ├── client.ts         # D1 client factory
│           └── seed/             # Seed validation, DTO mappers, SQL generator
└── apps/
    ├── api/                      # Workers + Hono (wrangler.jsonc, src/app.ts, src/routes/)
    └── web/                      # Vite + React + Tailwind (src/views/, src/components/)
```

> **(planned)** Phase 2+ adds `apps/api/src/services/` and `middleware/`, and web components
> such as `VotePanel` and `CommentThread`.

---

## Getting Started

### Prerequisites

- Node.js 22 or newer
- pnpm 12 (`corepack enable` picks up the version pinned in `package.json`)
- Wrangler is installed as a dev dependency; a Cloudflare account is only needed to deploy
- No Discord application or other secrets are needed for Demo v1

### Setup

```bash
git clone <repo-url> talisman-vault-mhwilds
cd talisman-vault-mhwilds
pnpm install
pnpm db:migrate       # create the local D1 database
pnpm db:seed          # load base-v1 reference data
```

### Development

```bash
pnpm dev              # API on http://localhost:8787, web on http://localhost:5173
pnpm typecheck        # strict type checking across all packages
pnpm test             # Vitest across all packages
pnpm build            # web production build + Worker dry-run bundle
pnpm format           # Prettier
```

The web dev server proxies `/api` to the local Worker.

### Environment variables

Worker variables live in `apps/api/wrangler.jsonc` (`vars`); secrets go in
`apps/api/.dev.vars` (git-ignored). See `.env.example` for the full list.

| Variable                | Used by | Phase | Description                          |
| ----------------------- | ------- | ----- | ------------------------------------ |
| `RULESET_VERSION`       | api     | 1     | Active ruleset, `base-v1`            |
| `WEB_ORIGIN`            | api     | 1     | Origin allowed by CORS               |
| `DISCORD_CLIENT_ID`     | api     | MVP   | Discord OAuth2 application ID        |
| `DISCORD_CLIENT_SECRET` | api     | MVP   | Discord OAuth2 secret (never commit) |
| `DISCORD_REDIRECT_URI`  | api     | MVP   | OAuth2 callback URL                  |
| `SESSION_SECRET`        | api     | MVP   | Session signing secret               |

---

## Database & Seed Workflow

```text
schema.ts ──drizzle-kit──▶ migrations/*.sql ──wrangler──▶ local D1
mhwilds-base-v1.json ──Zod + cross-checks──▶ seeds/generated/*.sql ──wrangler──▶ local D1
```

1. **Schema** — `packages/db/src/schema.ts` (Drizzle, SQLite/D1 types).
2. **Migrations** — `pnpm db:generate --name <change>` writes to `packages/db/migrations/`;
   `pnpm db:migrate` applies them to the local D1 database.
3. **Seed data** — `packages/db/seeds/mhwilds-base-v1.json`: R5–R8 rarities and drop rates,
   10 skill pools with leveled skills, per-rarity slot rules with valid decoration layouts,
   and 14 weapons, all with English / Japanese / Traditional Chinese names.
4. **Seeding** — `pnpm db:seed` validates the JSON (schema, duplicate IDs, broken references),
   generates upsert SQL into `seeds/generated/` (git-ignored), and executes it. It is
   idempotent: re-running updates rows instead of duplicating them. Rows removed from the
   JSON are not deleted.

```bash
pnpm db:generate --name <change>   # new migration after editing schema.ts
pnpm db:migrate                    # apply migrations to local D1
pnpm db:seed                       # validate + upsert seed data
pnpm db:reset                      # wipe local D1, migrate, and seed
```

> **(planned)** Remote D1: create the database with `wrangler d1 create talisman-vault`, put its
> ID in `apps/api/wrangler.jsonc`, and run the same commands with `--remote`.

---

## Deployment

Demo v1 deploys only the **web app**, as a static site on Cloudflare Pages. It needs no API,
database, or secrets: reference data is bundled at build time.

| Item              | Value                                        |
| ----------------- | -------------------------------------------- |
| Pages project     | `talisman-vault` (`apps/web/wrangler.jsonc`) |
| Production URL    | `https://talisman-vault.pages.dev`           |
| Production branch | `main`                                       |
| Preview URLs      | `https://<branch>.talisman-vault.pages.dev`  |

### First-time setup

```bash
pnpm cf:login         # opens the browser to authorize Wrangler with your Cloudflare account
pnpm cf:whoami        # confirm the account
```

### Deploy

```bash
pnpm deploy:web       # build apps/web and upload it to Cloudflare Pages
```

The current Git branch decides the target: on `main` it updates the production URL; on any
other branch it creates a preview URL, which is useful for sharing design alternatives
without touching production. The first run asks to create the project; use `main` as the
production branch. If the project name is taken, change `name` in `apps/web/wrangler.jsonc`.

> **(planned)**
>
> - Git-connected automatic deploys (verify Cloudflare's build image supports pnpm 12 first).
> - API Worker and remote D1 deployment from Phase 2 (see
>   [Database & Seed Workflow](#database--seed-workflow)).

---

## API Overview

Base URL: `/api/v1` · JSON only · Error envelope: `{ "error": { "code", "message", "details" } }`

| Area          | Method & Path                                                           | Auth                  | Phase |
| ------------- | ----------------------------------------------------------------------- | --------------------- | ----- |
| Health        | `GET /health`                                                           | Public                | ✅ 1  |
| Rules         | `GET /rulesets`, `GET /skill-groups`, `GET /weapons`                    | Public                | 2     |
| Validation    | `POST /charms/validate`                                                 | Public                | 2     |
| Weapon boards | `GET /weapons/:weaponId/tiers` (filters: `tier`, `focusTag`)            | Public                | 2     |
| Weapon boards | `PUT /weapons/:weaponId/tiers/:charmId`                                 | `squad_lead`, `admin` | MVP   |
| Summary board | `GET /summary` (filter by tier)                                         | Public                | 2     |
| Summary board | `POST /summary/recalculate`                                             | `admin`               | MVP   |
| Charms        | `GET /charms`                                                           | Public                | 2     |
| Charms        | `POST /charms`                                                          | `member`+             | MVP   |
| Auth          | `GET /auth/discord/login`, `GET /auth/discord/callback`, `GET /auth/me` | —                     | MVP   |
| Votes         | `GET /charms/:charmId/votes`                                            | Public                | MVP   |
| Votes         | `POST /charms/:charmId/votes`                                           | `member`+             | MVP   |
| Comments      | `GET /comments`                                                         | Public                | MVP   |
| Comments      | `POST /comments`                                                        | `member`+             | MVP   |

The full contract (request/response shapes) lives in `docs/`. Request validation schemas
are already defined in `packages/shared/src/schemas.ts`.

---

## Data Model Overview

11 tables, grouped by responsibility:

| Group                | Tables                                                                 | Purpose                                                                                |
| -------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Rules & dictionaries | `rulesets`, `talisman_slot_rules`, `skill_groups`, `skills`, `weapons` | Versioned rarity rules, slot combinations, skill pools, localized weapon names         |
| Charms & tiers       | `charms`, `weapon_charm_tiers`, `cross_weapon_summary`                 | Tracked charms (unique `signature_key`, `focus_tag`), per-weapon tiers, cached summary |
| Community            | `users`, `charm_votes`, `charm_comments`                               | Discord identities and roles, tier votes, discussion threads                           |

---

## Domain Rules

### Cross-weapon summary tier

Evaluated top-down; the first matching rule wins.

| Summary tier | Condition                                    | Reason code                  |
| ------------ | -------------------------------------------- | ---------------------------- |
| **S**        | Any weapon is `S`, **or** 3+ weapons are `A` | `weapon_s` / `multi_a_3plus` |
| **A**        | Any weapon is `A`, **or** 3+ weapons are `B` | `weapon_a` / `multi_b_3plus` |
| **B**        | At least one weapon is `B`                   | `weapon_b`                   |
| **C**        | All weapons are `C` or unrated               | `all_c`                      |

### Roles

| Role         | Permissions                                                 |
| ------------ | ----------------------------------------------------------- |
| `member`     | Nominate charms, vote, comment                              |
| `squad_lead` | Member permissions + set official weapon tiers              |
| `admin`      | Squad lead permissions + trigger full summary recalculation |

---

## Roadmap

### MVP (after Demo v1)

- [ ] Discord OAuth2 sign-in and roles (`member`, `squad_lead`, `admin`)
- [ ] Charm nominations, tier votes, and discussion comments
- [ ] Role-protected tier writes and summary recalculation
- [ ] Rate limiting and abuse protection on write endpoints
- [ ] Moderation tools for comments and nominations
- [ ] Defined policy for how community votes inform official tiers
- [ ] Automated tests and CI for `packages/shared` and `apps/api`

### Production

- [ ] Monitoring, error reporting, and usage dashboards
- [ ] Backup and restore procedure for D1
- [ ] Mobile app client consuming `/api/v1`
- [ ] Public deployment guide

### DLC expansion — _Monster Hunter Wilds: Ascendance_ (reserved)

- [ ] Add `ascendance-v2` ruleset and seed file alongside `base-v1`
- [ ] Ruleset switcher in API queries and web UI
- [ ] Migration notes for any new rarities, skill pools, or slot formats

> The data model already isolates rules by `rulesetVersion`, so new rulesets are additive.

---

## Contributing

Please read [`CLAUDE.md`](CLAUDE.md) before contributing. Key points:

- **English is the working language** for code, comments, docs, commit messages, and PRs.
  Japanese and Traditional Chinese belong only in localized data fields and UI locale files
  (`apps/web/src/i18n/messages/`). New UI text needs all three locales.
- Follow the specs in `docs/`; do not invent conflicting table, column, or endpoint names.
- Keep business logic in `packages/shared` or `apps/api`, not in UI components.
- Build one vertical slice at a time.
- Before opening a PR: `pnpm typecheck && pnpm test && pnpm format:check`.

---

## License & Disclaimer

License: _TBD_.

Talisman Vault is an unofficial fan project and is not affiliated with or endorsed by Capcom.
_Monster Hunter_ and _Monster Hunter Wilds_ are trademarks of Capcom Co., Ltd.
