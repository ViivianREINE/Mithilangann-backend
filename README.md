# Mithilangann Backend

The API behind **Mithilangan (मिथिलांगन)**, a digital cultural museum of Mithila. It owns the database, the editorial workflow, media storage and search. The public website ([Mithilangann-frontend](https://github.com/ViivianREINE/Mithilangann-frontend)) reads only published content. The editorial CMS ([Mithilangann-cms](https://github.com/ViivianREINE/Mithilangann-cms)) writes through authenticated endpoints.

**Stack:** Node.js 22 · TypeScript · Express 4 · Zod · Drizzle ORM · PostgreSQL 16 (Supabase in production) · Vitest + Supertest.

## Quick start

```bash
cp .env.example .env            # then set JWT_SECRET to a long random string
createdb mithilangan            # or point DATABASE_URL at Supabase/any Postgres 14+
npm install
npm run db:migrate
npm run db:seed                 # starter archive + 4 dev accounts
npm run dev                     # http://localhost:4000
```

- API docs (Swagger UI): <http://localhost:4000/api/v1/docs>
- OpenAPI JSON: <http://localhost:4000/api/v1/openapi.json>
- Health: <http://localhost:4000/api/v1/health>

**Development accounts** (password = `SEED_DEV_PASSWORD`, default `MithilaDev#2026`):
`admin@`, `publisher@`, `reviewer@`, `editor@mithilangan.local`. They exist only in development seeds. Never seed production with them.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start with reload |
| `npm run build` / `npm start` | Compile to `dist/` and run |
| `npm test` | Integration tests against `<DATABASE_URL>_test` (or `TEST_DATABASE_URL`). **Wipes that database.** |
| `npm run lint` / `npm run typecheck` | ESLint / tsc |
| `npm run db:generate` | Create a new SQL migration from `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Seed the starter archive (refuses if entries exist; refuses in production) |
| `npm run db:reset` | Drop everything, migrate, seed (development only) |
| `npm run user:create` | Create a CMS account (safe in production; password from `NEW_USER_PASSWORD`) |
| `npm run archive:import` | Load the researched starter archive into an empty production database as one admin |

## Production bootstrap

The development seed refuses to run in production, so a production database starts empty. After the first deploy has run migrations (`preDeployCommand` in `render.yaml`), open a shell on the Render service and:

```bash
# 1. First admin (use a real address and a long unique password)
NEW_USER_PASSWORD='…' node dist/scripts/create-user.js --email you@example.org --name "Your Name" --role admin

# 2. Starter archive, attributed to that admin. Without --publish every entry waits "in review" in the CMS.
node dist/scripts/import-archive.js --as you@example.org            # review first (recommended)
node dist/scripts/import-archive.js --as you@example.org --publish  # or publish the 90 ready entries now
```

Then create the rest of the team from the CMS **Users** screen. Both scripts refuse to overwrite: the user script stops if the email exists, the import stops if any entry exists.

## How content flows

```
editor ──create/edit──▶ draft ──submit──▶ in_review ──approve (reviewer)──▶ approved ──publish (publisher)──▶ published
   ▲                       ▲                    │reject                                          │unpublish/archive
   └───────────────────────┴────────────────────┘                                                ▼
```

- `entries` holds the **working copy**. Every change writes a row in `revisions` and an `audit_logs` record.
- Publishing copies an immutable snapshot into `published_entries`. **Public endpoints read only that table**, so drafts can never leak. Editing a published entry sends the working copy back to `draft`; the live version stays online until the edit is re-approved and re-published.
- Publication rules: at least one cited source (unless the entry is marked illustrative), and an English or original-language title. Media with `pending` or `restricted` permission is hidden from the public site automatically.
- Authors cannot approve their own entries (admins excepted). Only reviewers can set verification to `community_reviewed` or `expert_verified`.

## Roles

| Role | Can |
|---|---|
| editor | create/edit entries, sources, media; submit for review |
| reviewer | + approve/reject, verify sources, read audit log |
| publisher | + publish, unpublish, archive, restore, delete unused sources/media, delete unpublished entries |
| admin | + manage users, delete anything |

## Security notes

- Passwords: bcrypt (cost 12). Sessions: signed JWT in an **httpOnly, SameSite=Lax** cookie (`Secure` in production). Bearer tokens are accepted for scripts.
- Cookie-authenticated writes must send `X-Mithilangan-Client: cms` (CSRF defence in depth). CORS is restricted to `CORS_ORIGINS`.
- Login is rate limited (10 per 15 min per IP); the API overall is limited to 600 requests per minute.
- Uploads are checked by magic bytes (JPEG/PNG/WebP, MP3/WAV/OGG/M4A/FLAC, PDF), size-limited, given random names, and served with `nosniff` and a locked-down CSP. Storage credentials never reach the browser.
- Logs redact authorization headers and cookies. Configuration is validated at boot without printing values.

## Starter archive

`src/seed/data/` contains the source-backed starter archive: 105 entries across all ten sections, 66 sources and 40 media items. Images are openly licensed Wikimedia Commons files, credited and linked. Music uses official YouTube uploads as embeds only. In development, 90 entries go through review and publication; the rest are left in `draft`/`in_review` with editorial notes explaining what is missing.

All seeded content is labelled `source_cited`, **not** community- or expert-reviewed. It needs review by knowledgeable members of the Maithili and Angika communities before production. See `PROJECT-OPERATIONS/RESEARCH-REPORT.md`.

## Deployment

See `render.yaml` (Render blueprint) and `PROJECT-OPERATIONS/DEPLOYMENT.md`. Production uses Supabase Postgres (`DATABASE_SSL=true`) and Supabase Storage (`STORAGE_DRIVER=supabase`). Migrations run as a pre-deploy step.

## Environment

All variables are documented in [`.env.example`](./.env.example).
