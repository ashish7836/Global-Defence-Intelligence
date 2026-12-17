# Global Defence Intelligence (GDI)

**A full-stack public-source defence, aerospace and military-industry research platform.**
Nineteen country profiles · 121 equipment and programme records · 45 manufacturer profiles · ten-year
financial series · interactive world map · comparison engine · global search · role-gated admin console —
backed by PostgreSQL and Prisma.

[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169e1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2d3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/licence-MIT-3fae8a?style=flat-square)](LICENSE)

**[Live dashboard →](https://ashish7836.github.io/Global-Defence-Intelligence/)** · **[Project overview →](https://ashish7836.github.io/Global-Defence-Intelligence/project.html)**

> **Two builds in one repository.**
>
> | Build | What it is | Where |
> | --- | --- | --- |
> | **Static dashboard** | A working client-side dashboard that renders from a JSON export of the database. No server, no database, no build step. | `index.html`, `assets/`, `data/` — live on GitHub Pages |
> | **Full-stack app** | The server-rendered Next.js application with PostgreSQL, Prisma, the admin console and the REST API. | `src/`, `prisma/` — run locally per section 2 |

> **Scope statement.** GDI documents publicly reported programme, industry and budget information. It
> deliberately excludes tactical deployments, basing and force posture, targeting information,
> vulnerabilities, weapon-use instruction and any non-public technical specification.

![Dashboard](docs/screenshots/dashboard.png)

---

## Contents

1. [Stack](#1-stack) · 2. [Quick start](#2-quick-start) · 3. [Application map](#3-application-map) ·
3b. [Static dashboard](#3b-static-dashboard) ·
4. [API](#4-api) · 5. [Database model](#5-database-model) · 6. [Data quality](#6-data-quality-model) ·
7. [Security](#7-security) · 8. [Performance](#8-performance) · 9. [Deployment](#9-deployment) ·
10. [CSV import](#10-csv-import-format) · 11. [Project layout](#11-project-layout) ·
12. [Screenshots](#12-screenshots) · 13. [Scripts](#13-scripts) · 14. [Limitations](#14-limitations)

---

## 1. Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14 (App Router, React Server Components) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS with a custom dark-navy design system |
| Icons | Lucide |
| Charts | Recharts |
| Map | `d3-geo` + `world-atlas` TopoJSON (natural-earth projection, rendered as SVG) |
| Flags | Bundled SVG flag set (`flag-icons`, MIT) — no emoji-font dependency |
| Database | PostgreSQL 14+ |
| ORM | Prisma 5 (schema, migrations, seed) |
| Auth | Signed JWT session cookie (`jose`), hashed session records, bcrypt passwords, RBAC |
| Validation | Zod on every API route and server action |
| Rate limiting | Fixed-window limiter on all public API routes and the login action |

## 2. Quick start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
#   set DATABASE_URL, AUTH_SECRET (openssl rand -hex 32) and the seed admin credentials

# 3. Create the schema
npx prisma migrate deploy      # or: npx prisma migrate dev
npm run db:seed                # loads the reference dataset

# 4. Run
npm run dev                    # http://localhost:3000
# or
npm run build && npm start
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `AUTH_SECRET` | HMAC key for session JWTs (≥ 16 characters; use 64 hex characters) |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Bootstrap administrator created by the seed |
| `NEXT_PUBLIC_SITE_NAME` | Public product name |

### Seed accounts

| Email | Password | Role |
| --- | --- | --- |
| `admin@gdi.example` | `GdiAdmin!2026` | ADMIN |
| `analyst@gdi.example` | `GdiAnalyst!2026` | ANALYST |
| `viewer@gdi.example` | `GdiViewer!2026` | VIEWER |

Change these immediately in any real deployment.

## 3. Application map

| Route | What it does |
| --- | --- |
| `/` | Dashboard: KPIs, interactive map, expenditure trend, ranking, industry panels, recent records |
| `/countries` | Country database with search, region filter and sort |
| `/countries/[slug]` | Full profile: force structure, industry, programme tables, finance series, procurement, cooperation, timeline, sources |
| `/branches/army` · `/navy` · `/air` · `/technology` | Branch research sections with category coverage and record tables |
| `/programmes` | Central catalogue with search, five filters, sorting and server-side pagination |
| `/programmes/[slug]` | Record detail with procurement history, contract information, references and related records |
| `/manufacturers` · `/manufacturers/[slug]` | Industry database and company profiles |
| `/economics` | Defence-economics dashboard: trends, burden, illustrative R&D/procurement splits, methodology table |
| `/map` | Interactive world map: region filters, cooperation arcs, industry overlay, regional breakdown |
| `/compare` | Comparison engine for up to four countries (charts + indicator table) |
| `/search` | Global search across countries, programmes, manufacturers and sources, with history |
| `/sources` | Source register, confidence taxonomy and editorial boundaries |
| `/login` | Analyst sign-in |
| `/admin` | Console: verification queue, quality distribution, import history, audit trail |
| `/admin/countries` · `/admin/programmes` · `/admin/manufacturers` · `/admin/finance` · `/admin/sources` | Record management |
| `/admin/import` | CSV import with row-level validation and a job log |
| `/admin/users` · `/admin/audit` | Role management (ADMIN only) and the full change trail |

## 3b. Static dashboard

`index.html` is a self-contained dashboard that runs with no server at all: it fetches one JSON file and
renders every view in the browser.

```
index.html                 # app shell
assets/gdi.css             # design system
assets/core.js             # formatting, SVG charts, world map (TopoJSON decode + Natural Earth projection)
assets/views.js            # dashboard, countries, country, branches, programmes, industry, economics, map, compare, search, sources
assets/app.js              # hash router, filters, event delegation
assets/flags/*.svg         # bundled flag set
data/gdi-db.json           # the database file (238 KB)
data/countries-110m.json   # Natural Earth geometry for the map (106 KB)
project.html               # project overview page
```

Routes: `#/` dashboard · `#/countries` · `#/country/india` · `#/branch/navy` · `#/programmes` ·
`#/programme/ins-vikrant` · `#/manufacturers` · `#/manufacturer/saab` · `#/economics` · `#/map` ·
`#/compare` · `#/search?q=frigate` · `#/sources` · `#/about`.

Everything works client-side: live search, filters, sorting, pagination, country comparison, the interactive
map with cooperation arcs and the industry overlay. Charts and the map are hand-written SVG — no chart
library, no map library, no CDN, no runtime dependency.

**Regenerating the data file** (after changing the seed dataset or the database):

```bash
npx esbuild scripts/export-static-data.ts --bundle --platform=node --format=esm --outfile=/tmp/export.mjs
node /tmp/export.mjs      # writes data/gdi-db.json
```

The full-stack build remains the source of truth: the export script reads the same `prisma/data/*` modules
that seed PostgreSQL.

| Static dashboard | Static world map |
| --- | --- |
| ![Static dashboard](docs/screenshots/static-dashboard.png) | ![Static map](docs/screenshots/static-map.png) |

## 4. API

All endpoints are rate limited and return `429` with `Retry-After` when exceeded.

| Endpoint | Description |
| --- | --- |
| `GET /api/health` | Liveness plus database reachability |
| `GET /api/search?q=&limit=` | Instant-search suggestions (also records the query for history) |
| `GET /api/countries?region=&q=&sort=` | Country list with budget, personnel and record counts |
| `GET /api/countries/[slug]` | Full country payload including branches, programmes, finance and sources |
| `GET /api/programmes?country=&branch=&category=&status=&manufacturer=&q=&page=` | Paginated programme catalogue |
| `GET /api/manufacturers?q=&country=` | Manufacturer list |
| `GET /api/economics` | Expenditure series plus country summary |
| `GET /api/compare?c=india,usa,china` | Side-by-side comparison payload |

Example:

```bash
curl "http://localhost:3000/api/programmes?branch=NAVY&status=IN_SERVICE&page=1"
```

## 5. Database model

Prisma models (see `prisma/schema.prisma`):

- **Reference** — `Region`, `Country`, `MilitaryBranch`, `EquipmentCategory`, `Manufacturer`
- **Programmes** — `EquipmentProgramme`, `ProcurementProgramme`, `ProgrammeSource`
- **Economics** — `FinancialStatistic` (unique on country + metric + year)
- **Context** — `HistoricalEvent`, `Partnership`, `CountryPartnership`
- **Provenance** — `DataSource`, `VerificationRecord`
- **Access** — `User`, `Session`, `SavedResearch`, `SearchQuery`, `AuditLog`, `ImportJob`

Design notes:

- Every factual row carries `dataQuality` (`CONFIRMED` / `HISTORICAL` / `ESTIMATE` / `ILLUSTRATIVE`) and, where relevant, `verificationStatus` and `lastVerifiedAt`.
- Indexes cover the filter paths actually used by the UI (`countryId`, `branch`, `categoryId`, `manufacturerId`, `status`, `metric+year`).
- Unique constraints: `Country.iso2`, `Country.iso3`, `Country.slug`, `EquipmentProgramme.slug`, `MilitaryBranch(countryId, kind)`, `FinancialStatistic(countryId, metric, year)`, `CountryPartnership(countryId, partnershipId)`.
- Cascade deletes on dependent rows (branches, finance, country partnerships, sessions).

## 6. Data quality model

| Marker | Meaning |
| --- | --- |
| `CONFIRMED` | Primary or official source, current at the verification date |
| `HISTORICAL` | Accurate at a past date, retained unchanged |
| `ESTIMATE` | Analytical estimate or modelled interpolation, methodology stated |
| `ILLUSTRATIVE` | Demonstration value for interface purposes only |

2024 expenditure figures are SIPRI Military Expenditure Database values (April 2025 release) for the countries where they are published. Historical points in each ten-year series are modelled trend estimates derived from the published 2024 level and each country's real-terms trajectory; they are stored as `ESTIMATE` with a methodology note and are intended to be replaced by a direct SIPRI import. R&D and procurement splits are `ILLUSTRATIVE` demonstration values.

Where a figure is not published — the UAE consolidated budget, Egypt's off-budget military activity, most local-currency budget lines — the record says so instead of presenting an invented number.

## 7. Security

- Session JWT (HS256) in an `httpOnly`, `sameSite=lax`, `secure`-in-production cookie; every session is also persisted server-side and can be revoked.
- Passwords hashed with bcrypt (cost 10); login is rate limited to 8 attempts per minute per IP.
- RBAC with three ranks (`VIEWER` < `ANALYST` < `ADMIN`). Every server action re-checks the role — the UI never decides authorisation on its own.
- `/admin/*` is gated twice: edge middleware redirects requests without a session cookie, and the admin layout plus each action verify the session and role against the database.
- All mutations are validated with Zod and written to `AuditLog` with user, entity, diff and IP.
- Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) are set in `next.config.mjs`.
- Public API routes are rate limited; responses are marked `no-store`.

Hardening for production: rotate `AUTH_SECRET`, put the app behind TLS, move the rate-limit store to Redis for multi-instance deployments, and add a CSP.

## 8. Performance

- Server-side pagination on the catalogue (12 records per page) — the client never receives the full table.
- Prisma `select`/`include` projections keep payloads small; indexes back every filter.
- Charts are client components rendered with animation disabled, so first paint is stable and screenshots are deterministic.
- The world map ships as one bundled TopoJSON file with no runtime tile requests or external CDN dependency.
- Dynamic rendering (`force-dynamic`) on database pages avoids build-time database access, so `next build` works without a reachable database.

## 9. Deployment

1. Provision PostgreSQL (Neon, Supabase, RDS, or a container).
2. Set `DATABASE_URL` and `AUTH_SECRET` in the host's environment.
3. Run `npx prisma migrate deploy` during release, then `npm run db:seed` once (or import your own data).
4. Build with `npm run build` and start with `npm start`.
5. Recommended: `output: 'standalone'` for container builds, a health check on `/api/health`, and daily `pg_dump` backups.

## 10. CSV import format

`/admin/import` accepts a CSV with a header row:

```csv
name,country,branch,category,status,description,development_year,introduction_year,slug_suffix
Example Frigate,india,NAVY,frigate,PLANNED,Illustrative row used to test the import pipeline,2025,,
```

- `country` and `category` must match existing slugs (lowercase, hyphenated).
- `branch` ∈ `ARMY | NAVY | AIR_FORCE | JOINT | SPACE`; `status` ∈ `IN_SERVICE | IN_DEVELOPMENT | UNDER_CONTRACT | PLANNED | RETIRED | CANCELLED | UNKNOWN`.
- Imported rows are stored as `ESTIMATE` with `verificationStatus = PENDING` and enter the admin verification queue.
- A sample file is provided at `public/sample-import.csv`.

## 11. Project layout

```
prisma/
  schema.prisma          # 18 models, enums, indexes, constraints
  migrations/            # SQL migration history
  seed.ts                # idempotent seed (upserts)
  data/                  # countries, manufacturers, programmes, economics, sources, events, partnerships
src/
  app/                   # routes: dashboard, countries, branches, programmes, manufacturers,
                         # economics, map, compare, search, sources, login, admin, api
  components/            # design-system primitives, charts, world map, filters, forms
  lib/                   # prisma client, auth, rate limiting, queries, formatting, constants
public/sample-import.csv
```

## 12. Screenshots

All captures are from the production build served against a seeded PostgreSQL database.

| Dashboard | Country database |
| --- | --- |
| ![Dashboard](docs/screenshots/dashboard.png) | ![Countries](docs/screenshots/countries.png) |

| Country profile | Interactive world map |
| --- | --- |
| ![Country profile](docs/screenshots/country-india.png) | ![World map](docs/screenshots/map.png) |

| Programme catalogue | Programme record |
| --- | --- |
| ![Catalogue](docs/screenshots/catalogue.png) | ![Programme](docs/screenshots/programme.png) |

| Defence economics | Comparison engine |
| --- | --- |
| ![Economics](docs/screenshots/economics.png) | ![Compare](docs/screenshots/compare.png) |

| Manufacturer database | Global search |
| --- | --- |
| ![Manufacturers](docs/screenshots/manufacturers.png) | ![Search](docs/screenshots/search.png) |

The same images are published on the [project page](https://ashish7836.github.io/Global-Defence-Intelligence/), which is served from `docs/` by GitHub Pages.

## 13. Scripts

| Script | Action |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Prisma generate + production build |
| `npm start` | Production server |
| `npm run db:generate` | Regenerate the Prisma client |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:migrate:dev` | Create and apply a migration in development |
| `npm run db:seed` | Load the reference dataset |
| `npm run db:studio` | Prisma Studio |
| `npm run db:reset` | Drop, re-migrate and re-seed |

## 14. Limitations

- Several countries (notably the UAE and Egypt) do not publish consolidated defence budgets; those figures are analytical estimates and are marked as such.
- Chinese and Russian figures carry wider uncertainty than SIPRI's headline numbers imply; both records are marked `ESTIMATE`.
- Historical financial points are modelled, not sourced year by year. The correct fix is a direct import of the SIPRI Milex workbook — the schema already supports it.
- The rate limiter is in-memory and therefore per-instance.
