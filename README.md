# Talisman Vault (MHWilds)

> A low-cost, multilingual talisman evaluation and community board for *Monster Hunter Wilds*.

**Package scope:** `@talisman-vault/mhwilds` · **Languages:** English / Traditional Chinese / Japanese · **Ruleset:** `base-v1`

Appraised talismans (R5–R8) pile up fast, and equipment box space is limited. Talisman Vault helps
hunters decide what to keep by combining **14 per-weapon tier boards (S / A / B / C)** with a
**15th cross-weapon summary board**, plus Discord-authenticated nominations, votes, and discussion.

---

## Table of Contents

- [Project Status](#project-status)
- [Features](#features)
- [Architecture](#architecture)
- [Repository Layout](#repository-layout)
- [Getting Started](#getting-started)
- [Database & Seed Workflow](#database--seed-workflow)
- [API Overview](#api-overview)
- [Data Model Overview](#data-model-overview)
- [Domain Rules](#domain-rules)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License & Disclaimer](#license--disclaimer)

---

## Project Status

| Stage | Scope | Status |
| --- | --- | --- |
| **Demo v1** | Base-game rules, 14 weapon boards, summary board, Discord voting & comments | 🚧 In progress |
| **MVP** | Hardened Demo for public community use (see [Roadmap](#roadmap)) | ⏳ Planned |
| **Production** | Stable public release, observability, mobile client | ⏳ Planned |
| **DLC — Ascendance** | `ascendance-v2` ruleset alongside `base-v1` | ⏳ Reserved |

### Demo v1 milestones

- [ ] **Phase 1 — Foundation:** monorepo scaffold, `packages/db` (11-table schema + idempotent seed), `packages/shared` (types, Zod schemas, summary logic)
- [ ] **Phase 2 — Rules & Boards API:** rule lookups, charm validation, weapon tier read/write, summary recalculation
- [ ] **Phase 3 — Auth & Community:** Discord OAuth2, roles, nominations, votes, comments
- [ ] **Phase 4 — Web UI:** slot badges, 14 weapon tabs + summary board, box-space filter, vote & comment panels

> Update this checklist as each phase lands. Sections below marked **(planned)** describe the
> target design and will be replaced with verified instructions once implemented.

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
- **Discord community** — sign in with Discord to nominate charms, vote on tiers, and comment
  on charms, weapon boards, or summary rules.
- **Multilingual data** — every rule, skill, and weapon carries English, Japanese, and
  Traditional Chinese names.

### Out of scope for Demo v1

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
                                     Discord OAuth2
```

| Layer | Technology | Notes |
| --- | --- | --- |
| Monorepo | pnpm workspaces, TypeScript (strict) | Single language across all packages |
| Web | Cloudflare Pages | Presentation only; no business logic |
| API | Cloudflare Workers + Hono | Stateless REST, `Cache-Control` on read-heavy endpoints |
| Database | Cloudflare D1 + Drizzle ORM | Normalized tables, explicit indexes, cached summary table |
| Shared | TypeScript + Zod | DTOs, validators, pure summary-tier functions |
| Auth | Discord OAuth2 | Roles: `member`, `squad_lead`, `admin` |

**Design principles**

1. **Low running cost** — edge caching and a precomputed summary table keep D1 reads and writes low.
2. **One API for every client** — web today, mobile later; shared logic lives in `packages/shared`.
3. **Base game first, DLC-ready** — every ruleset-scoped record carries `rulesetVersion`.

---

## Repository Layout

> **(planned)** Target layout. Directories are created as each phase is implemented.

```text
talisman-vault-mhwilds/
├── CLAUDE.md                # Collaboration rules (language policy, architecture constraints)
├── README.md                # This file
├── package.json             # Root workspace scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── .env.example
├── docs/                    # English specs (schema, API contract, seed data, rules)
├── packages/
│   ├── shared/              # DTOs, Zod schemas, summary-tier logic
│   └── db/                  # Drizzle schema, migrations, seed runner, seeds/mhwilds-base-v1.json
├── apps/
│   ├── api/                 # Workers + Hono REST API (routes, services, middleware)
│   └── web/                 # Pages UI (SlotBadge, TierBoard, SummaryBoard, VotePanel, CommentThread)
└── scripts/                 # Seed verification / normalization tools
```

---

## Getting Started

> **(planned)** Commands below are the intended interface and will be verified in Phase 1.

### Prerequisites

- Node.js (LTS)
- pnpm
- Cloudflare Wrangler CLI and a Cloudflare account (for D1 and deployment)
- A Discord application (for OAuth2 client ID and secret)

### Setup

```bash
git clone <repo-url> talisman-vault-mhwilds
cd talisman-vault-mhwilds
pnpm install
cp .env.example .env          # fill in Discord OAuth and D1 settings
```

### Development

```bash
pnpm dev          # run API and web locally
pnpm typecheck    # strict type checking across all packages
pnpm build        # build all packages
```

### Environment variables

| Variable | Used by | Description |
| --- | --- | --- |
| `DISCORD_CLIENT_ID` | api | Discord OAuth2 application ID |
| `DISCORD_CLIENT_SECRET` | api | Discord OAuth2 secret (never commit) |
| `DISCORD_REDIRECT_URI` | api | OAuth2 callback URL |
| `SESSION_SECRET` | api | Session signing secret |

> Final names will be defined in `.env.example`. Local Worker secrets go in `.dev.vars` (git-ignored).

---

## Database & Seed Workflow

> **(planned)**

1. **Schema** is defined in `packages/db/src/schema.ts` (Drizzle, SQLite/D1 types).
2. **Migrations** are generated into `packages/db/migrations/` and applied to local or remote D1.
3. **Seed data** lives in `packages/db/seeds/mhwilds-base-v1.json` and covers:
   - R5–R8 rarities and drop rates
   - 10 skill pools and their skills/levels
   - Per-rarity slot rules and valid decoration layouts
   - 14 weapon types with localized names
4. **Seed runner** (`packages/db/src/seed.ts`) is idempotent: running it again upserts rather
   than duplicates.

```bash
pnpm db:generate      # generate migrations from schema
pnpm db:migrate       # apply migrations to local D1
pnpm db:seed          # load base-v1 seed data (idempotent)
```

---

## API Overview

Base URL: `/api/v1` · JSON only · Error envelope: `{ "error": { "code", "message", "details" } }`

| Area | Method & Path | Auth |
| --- | --- | --- |
| Health | `GET /health` | Public |
| Rules | `GET /rulesets`, `GET /skill-groups`, `GET /weapons` | Public |
| Validation | `POST /charms/validate` | Public |
| Weapon boards | `GET /weapons/:weaponId/tiers` (filters: `tier`, `focusTag`) | Public |
| Weapon boards | `PUT /weapons/:weaponId/tiers/:charmId` | `squad_lead`, `admin` |
| Summary board | `GET /summary` (filter by tier) | Public |
| Summary board | `POST /summary/recalculate` | `admin` |
| Charms | `GET /charms` | Public |
| Charms | `POST /charms` | `member`+ |
| Auth | `GET /auth/discord/login`, `GET /auth/discord/callback`, `GET /auth/me` | — |
| Votes | `GET /charms/:charmId/votes` | Public |
| Votes | `POST /charms/:charmId/votes` | `member`+ |
| Comments | `GET /comments` | Public |
| Comments | `POST /comments` | `member`+ |

The full contract (request/response shapes) lives in `docs/`.

---

## Data Model Overview

11 tables, grouped by responsibility:

| Group | Tables | Purpose |
| --- | --- | --- |
| Rules & dictionaries | `rulesets`, `talisman_slot_rules`, `skill_groups`, `skills`, `weapons` | Versioned rarity rules, slot combinations, skill pools, localized weapon names |
| Charms & tiers | `charms`, `weapon_charm_tiers`, `cross_weapon_summary` | Tracked charms (unique `signature_key`, `focus_tag`), per-weapon tiers, cached summary |
| Community | `users`, `charm_votes`, `charm_comments` | Discord identities and roles, tier votes, discussion threads |

---

## Domain Rules

### Cross-weapon summary tier

Evaluated top-down; the first matching rule wins.

| Summary tier | Condition | Reason code |
| --- | --- | --- |
| **S** | Any weapon is `S`, **or** 3+ weapons are `A` | `weapon_s` / `multi_a_3plus` |
| **A** | Any weapon is `A`, **or** 3+ weapons are `B` | `weapon_a` / `multi_b_3plus` |
| **B** | At least one weapon is `B` | `weapon_b` |
| **C** | All weapons are `C` or unrated | `all_c` |

### Roles

| Role | Permissions |
| --- | --- |
| `member` | Nominate charms, vote, comment |
| `squad_lead` | Member permissions + set official weapon tiers |
| `admin` | Squad lead permissions + trigger full summary recalculation |

---

## Roadmap

### MVP (after Demo v1)

- [ ] Rate limiting and abuse protection on write endpoints
- [ ] Moderation tools for comments and nominations
- [ ] Defined policy for how community votes inform official tiers
- [ ] Automated tests and CI for `packages/shared` and `apps/api`
- [ ] UI localization bundles for `en`, `zh-TW`, `ja`

### Production

- [ ] Monitoring, error reporting, and usage dashboards
- [ ] Backup and restore procedure for D1
- [ ] Mobile app client consuming `/api/v1`
- [ ] Public deployment guide

### DLC expansion — *Monster Hunter Wilds: Ascendance* (reserved)

- [ ] Add `ascendance-v2` ruleset and seed file alongside `base-v1`
- [ ] Ruleset switcher in API queries and web UI
- [ ] Migration notes for any new rarities, skill pools, or slot formats

> The data model already isolates rules by `rulesetVersion`, so new rulesets are additive.

---

## Contributing

Please read [`CLAUDE.md`](CLAUDE.md) before contributing. Key points:

- **English is the working language** for code, comments, docs, commit messages, and PRs.
  Japanese and Traditional Chinese belong only in localized data fields and UI locale files.
- Follow the specs in `docs/`; do not invent conflicting table, column, or endpoint names.
- Keep business logic in `packages/shared` or `apps/api`, not in UI components.
- Build one vertical slice at a time.

---

## License & Disclaimer

License: _TBD_.

Talisman Vault is an unofficial fan project and is not affiliated with or endorsed by Capcom.
*Monster Hunter* and *Monster Hunter Wilds* are trademarks of Capcom Co., Ltd.
