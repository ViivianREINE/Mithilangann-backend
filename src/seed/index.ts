/**
 * Development seed. Builds the starter archive through the same service layer the API uses:
 * an editor creates and submits each entry, a reviewer approves it, and a publisher publishes it.
 * Entries marked state: 'draft' | 'in_review' stay in that state so the CMS shows real pending work.
 *
 * Usage: npm run db:seed        (refuses to run if entries already exist)
 *        npm run db:reset       (drop, migrate, seed)
 */
import { pathToFileURL } from 'node:url';
import { sql } from 'drizzle-orm';
import { db, pool, schema } from '../db/client.js';
import { config } from '../lib/config.js';
import { hashPassword, type AuthUser } from '../lib/auth.js';
import { createEntry, transitionEntry, updateEntry } from '../services/entries.js';
import type { EntryInput } from '../services/validation.js';
import { SOURCES, MEDIA, commonsUrl, commonsPage } from './data/library.js';
import { ENTRIES_A } from './data/entries-a.js';
import { ENTRIES_B } from './data/entries-b.js';
import { ENTRIES_C } from './data/entries-c.js';
import type { SeedEntry } from './data/types.js';

export const ALL_SEED_ENTRIES: SeedEntry[] = [...ENTRIES_A, ...ENTRIES_B, ...ENTRIES_C];

export async function seed({ publish = config.SEED_PUBLISH === 'true', log = console.log } = {}) {
  if (config.isProd) throw new Error('The development seed must not run in production.');
  await assertEmpty();

  // 1. Development accounts, one per role.
  const pw = await hashPassword(config.SEED_DEV_PASSWORD);
  const people = [
    { email: 'admin@mithilangan.local', name: 'Archive Admin', role: 'admin' as const },
    { email: 'publisher@mithilangan.local', name: 'Publishing Editor', role: 'publisher' as const },
    { email: 'reviewer@mithilangan.local', name: 'Cultural Reviewer', role: 'reviewer' as const },
    { email: 'editor@mithilangan.local', name: 'Research Editor', role: 'editor' as const },
  ];
  const users = await db.insert(schema.users).values(people.map((p) => ({ ...p, passwordHash: pw }))).returning();
  const by = (role: string) => { const u = users.find((x) => x.role === role)!; return { id: u.id, email: u.email, name: u.name, role: u.role } as AuthUser; };
  const result = await loadArchive({ editor: by('editor'), reviewer: by('reviewer'), publisher: by('publisher') }, { publish, log });
  log(`Seeded ${users.length} users. Development accounts: ${people.map((p) => `${p.email} (${p.role})`).join(', ')}. Password from SEED_DEV_PASSWORD.`);
  return result;
}

export async function assertEmpty() {
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(schema.entries);
  if (count > 0) throw new Error('Entries already exist. The starter archive can only be loaded into an empty archive.');
}

/**
 * Loads the source-backed starter archive (sources, media register, 105 entries, relations) through the
 * editorial service layer, then walks each entry to its target state. Used by the development seed and by
 * `npm run archive:import` in production (where one admin account acts in every role).
 */
export async function loadArchive(
  { editor, reviewer, publisher }: { editor: AuthUser; reviewer: AuthUser; publisher: AuthUser },
  { publish, log = console.log }: { publish: boolean; log?: (m: string) => void },
) {
  // 2. Sources and media register.
  const sourceIds: Record<string, string> = {};
  for (const [key, s] of Object.entries(SOURCES)) {
    const [row] = await db.insert(schema.sources).values({ ...s, verification: 'source_cited', createdBy: editor.id }).returning({ id: schema.sources.id });
    sourceIds[key] = row.id;
  }
  const mediaIds: Record<string, string> = {};
  for (const [key, m] of Object.entries(MEDIA)) {
    const isEmbed = m.kind === 'video_embed';
    const [row] = await db.insert(schema.media).values({
      kind: m.kind, title: m.title, creator: m.creator, license: m.license, licenseUrl: m.licenseUrl ?? null, permission: m.permission,
      altText: m.altText ?? null, caption: m.caption ?? null, category: m.category, credit: isEmbed ? `${m.creator} · via YouTube` : `${m.creator} · Wikimedia Commons · ${m.license}`,
      url: isEmbed ? `https://www.youtube.com/watch?v=${m.embedId}` : commonsUrl(m.file!),
      sourcePageUrl: isEmbed ? `https://www.youtube.com/watch?v=${m.embedId}` : commonsPage(m.file!),
      embedProvider: isEmbed ? 'youtube' : null, embedId: m.embedId ?? null, createdBy: editor.id,
    }).returning({ id: schema.media.id });
    mediaIds[key] = row.id;
  }

  // 3. Entries through the editorial workflow.
  const idBySlug: Record<string, string> = {};
  for (const e of ALL_SEED_ENTRIES) {
    for (const k of e.sources) if (!sourceIds[k]) throw new Error(`Unknown source "${k}" in ${e.slug}`);
    for (const [k] of e.media ?? []) if (!mediaIds[k]) throw new Error(`Unknown media "${k}" in ${e.slug}`);
    const translations: EntryInput['translations'] = [{ locale: 'en', ...e.en, subtitle: e.en.subtitle ?? null, significance: e.en.significance ?? null, regionalVariation: e.en.regionalVariation ?? null, reviewed: false, translatorNote: null }];
    if (e.hi) translations.push({ locale: 'hi', title: e.hi.title, summary: e.hi.summary ?? null, subtitle: null, body: null, significance: null, regionalVariation: null, reviewed: false, translatorNote: 'Title/summary only; machine-free draft awaiting review.' });
    if (e.mai) translations.push({ locale: 'mai', title: e.mai.title, summary: null, subtitle: null, body: null, significance: null, regionalVariation: null, reviewed: false, translatorNote: 'Title only; awaiting native-speaker body text.' });
    const full = await createEntry(editor, {
      slug: e.slug, section: e.section as EntryInput['section'], kind: e.kind, nature: e.nature, verification: e.verification ?? (e.sources.length ? 'source_cited' : 'unverified'),
      originalLocale: 'en', regions: e.regions ?? [], period: e.period ?? null, dateLabel: e.dateLabel ?? null, startYear: e.startYear ?? null, endYear: e.endYear ?? null,
      latitude: e.lat ?? null, longitude: e.lng ?? null, tags: e.tags ?? [], attributes: e.attributes ?? {}, editorialNotes: e.editorialNotes ?? null,
      isIllustrative: false, featured: !!e.featured, sortOrder: e.sortOrder ?? 0, translations,
      sources: e.sources.map((k) => ({ sourceId: sourceIds[k], locator: null, claim: null })),
      media: (e.media ?? []).map(([k, role]) => ({ mediaId: mediaIds[k], role })),
    });
    idBySlug[e.slug] = full.id;
  }

  // 4. Relations (second pass, since targets must exist), then workflow.
  let published = 0;
  for (const e of ALL_SEED_ENTRIES) {
    const id = idBySlug[e.slug];
    const rel = (e.related ?? []).filter((s) => idBySlug[s]).map((s) => ({ toId: idBySlug[s], relation: 'related' }));
    if (rel.length) await updateEntry(editor, id, { relations: rel }, 'Linked related entries');
    const state = e.state ?? 'published';
    if (state === 'draft') continue;
    await transitionEntry(editor, id, 'submit');
    if (state === 'in_review' || !publish) continue;
    await transitionEntry(reviewer, id, 'approve', { note: 'Starter archive: sources checked for existence; awaiting community review.' });
    await transitionEntry(publisher, id, 'publish');
    published++;
  }
  const missing = ALL_SEED_ENTRIES.flatMap((e) => (e.related ?? []).filter((s) => !idBySlug[s]).map((s) => `${e.slug} → ${s}`));
  log(`Loaded ${Object.keys(sourceIds).length} sources, ${Object.keys(mediaIds).length} media, ${ALL_SEED_ENTRIES.length} entries (${published} published).`);
  if (missing.length) log(`Unresolved related links (ignored): ${missing.join(', ')}`);
  return { idBySlug, published };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().then(() => pool.end()).catch((e) => { console.error(e.message); process.exit(1); });
}
