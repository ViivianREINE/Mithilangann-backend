# Contributing to Mithilangann Backend

1. Work on a feature branch (`feature/<topic>`). Never force-push shared branches.
2. Schema changes: edit `src/db/schema.ts`, run `npm run db:generate -- --name <change>`, commit the generated SQL in `drizzle/`. Never edit an applied migration.
3. Every endpoint validates its input with Zod and returns `{ data }` or `{ error: { code, message, details? } }`.
4. Public endpoints read only `published_entries`. Do not add a public route that touches `entries`.
5. Update `src/openapi.ts` and `PROJECT-OPERATIONS/API-CONTRACT.md` with any API change. The frontend and CMS depend on them.
6. Before pushing: `npm run lint && npm run typecheck && npm test && npm run build`.
7. Cultural content: never add unsourced claims as fact. Mark belief, folklore and oral tradition with the right `nature`, and record regional variation.
