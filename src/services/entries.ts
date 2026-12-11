import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { db, schema } from '../db/client.js';
import { ApiError, badRequest, forbidden, notFound } from '../lib/http.js';
import { atLeast, type AuthUser } from '../lib/auth.js';
import { audit } from '../lib/audit.js';
import type { EntryInput } from './validation.js';
import type { Status } from '../lib/taxonomy.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
const { entries, entryTranslations, entrySources, entryMedia, entryRelations, sources, media, revisions, publishedEntries } = schema;

export async function loadFull(id: string, tx: Tx | typeof db = db) {
  const [e] = await tx.select().from(entries).where(eq(entries.id, id));
  if (!e) throw notFound('Entry');
  // Sequential on purpose: inside a transaction all queries share one connection.
  const translations = await tx.select().from(entryTranslations).where(eq(entryTranslations.entryId, id));
  const srcs = await tx.select({ link: entrySources, source: sources }).from(entrySources).innerJoin(sources, eq(entrySources.sourceId, sources.id))
      .where(eq(entrySources.entryId, id)).orderBy(asc(entrySources.sort));
  const med = await tx.select({ link: entryMedia, media }).from(entryMedia).innerJoin(media, eq(entryMedia.mediaId, media.id))
      .where(eq(entryMedia.entryId, id)).orderBy(asc(entryMedia.sort));
  const rels = await tx.select({ toId: entryRelations.toId, relation: entryRelations.relation, slug: entries.slug, section: entries.section, kind: entries.kind })
      .from(entryRelations).innerJoin(entries, eq(entryRelations.toId, entries.id)).where(eq(entryRelations.fromId, id));
  return {
    ...e,
    translations,
    sources: srcs.map((r) => ({ ...r.source, locator: r.link.locator, claim: r.link.claim })),
    media: med.map((r) => ({ ...r.media, role: r.link.role })),
    relations: rels,
  };
}
export type FullEntry = Awaited<ReturnType<typeof loadFull>>;

/** Immutable snapshot used for revisions and for the public read model. */
export function snapshotOf(e: FullEntry) {
  const translations = Object.fromEntries(e.translations.map((t) => [t.locale, {
    title: t.title, subtitle: t.subtitle, summary: t.summary, body: t.body, significance: t.significance,
    regionalVariation: t.regionalVariation, reviewed: t.reviewed,
  }]));
  return {
    id: e.id, slug: e.slug, section: e.section, kind: e.kind, nature: e.nature, verification: e.verification,
    originalLocale: e.originalLocale, regions: e.regions, period: e.period, dateLabel: e.dateLabel,
    startYear: e.startYear, endYear: e.endYear, latitude: e.latitude, longitude: e.longitude, tags: e.tags,
    attributes: e.attributes, isIllustrative: e.isIllustrative, featured: e.featured, sortOrder: e.sortOrder,
    translations,
    sources: e.sources.map((s) => ({ id: s.id, title: s.title, author: s.author, institution: s.institution, url: s.url, archivalRef: s.archivalRef, sourceType: s.sourceType, year: s.year, verification: s.verification, locator: s.locator, claim: s.claim })),
    mediaIds: e.media.map((m) => ({ id: m.id, role: m.role })),
    relationIds: e.relations.map((r) => ({ id: r.toId, relation: r.relation })),
    version: e.version,
  };
}

function searchTextOf(e: FullEntry) {
  return [e.slug.replace(/-/g, ' '), ...e.tags, ...e.regions, e.period ?? '', ...e.translations.flatMap((t) => [t.title, t.subtitle ?? '', t.summary ?? '', t.body ?? ''])].join(' ');
}

async function writeChildren(tx: Tx, id: string, input: Partial<EntryInput>) {
  if (input.translations) {
    await tx.delete(entryTranslations).where(eq(entryTranslations.entryId, id));
    await tx.insert(entryTranslations).values(input.translations.map((t) => ({ ...t, entryId: id, updatedAt: new Date() })));
  }
  if (input.sources) {
    await tx.delete(entrySources).where(eq(entrySources.entryId, id));
    if (input.sources.length) await tx.insert(entrySources).values(input.sources.map((s, i) => ({ entryId: id, sourceId: s.sourceId, locator: s.locator, claim: s.claim, sort: i })));
  }
  if (input.media) {
    await tx.delete(entryMedia).where(eq(entryMedia.entryId, id));
    if (input.media.length) await tx.insert(entryMedia).values(input.media.map((m, i) => ({ entryId: id, mediaId: m.mediaId, role: m.role, sort: i })));
  }
  if (input.relations) {
    await tx.delete(entryRelations).where(eq(entryRelations.fromId, id));
    const rels = input.relations.filter((r) => r.toId !== id);
    if (rels.length) await tx.insert(entryRelations).values(rels.map((r) => ({ fromId: id, toId: r.toId, relation: r.relation }))).onConflictDoNothing();
  }
}

async function addRevision(tx: Tx, full: FullEntry, actor: AuthUser, note: string) {
  await tx.insert(revisions).values({ entryId: full.id, version: full.version, status: full.status, snapshot: snapshotOf(full), note, createdBy: actor.id });
}

/** Editors may only cite sources; reviewers and above confirm community/expert verification. */
function guardVerification(actor: AuthUser, v?: string) {
  if (v && ['community_reviewed', 'expert_verified'].includes(v) && !atLeast(actor, 'reviewer')) {
    throw forbidden('Only reviewers can mark content as community-reviewed or expert-verified');
  }
}

export async function createEntry(actor: AuthUser, input: EntryInput) {
  guardVerification(actor, input.verification);
  return db.transaction(async (tx) => {
    const { translations: _t, sources: _s, media: _m, relations: _r, ...fields } = input;
    void _t; void _s; void _m; void _r;
    const [row] = await tx.insert(entries).values({ ...fields, status: 'draft', version: 1, createdBy: actor.id, updatedBy: actor.id }).returning({ id: entries.id });
    await writeChildren(tx, row.id, input);
    const full = await loadFull(row.id, tx);
    await addRevision(tx, full, actor, 'Created');
    await audit(tx, actor.id, 'entry.create', 'entry', row.id, { slug: input.slug, section: input.section });
    return full;
  });
}

export async function updateEntry(actor: AuthUser, id: string, patch: Partial<EntryInput>, note?: string) {
  guardVerification(actor, patch.verification);
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(entries).where(eq(entries.id, id)).for('update');
    if (!current) throw notFound('Entry');
    if (current.status === 'archived') throw new ApiError(409, 'archived', 'Restore this entry before editing it');
    if (current.status === 'in_review' && !atLeast(actor, 'reviewer') && current.submittedBy !== actor.id) {
      throw forbidden('This entry is under review');
    }
    const { translations: _t, sources: _s, media: _m, relations: _r, ...fields } = patch;
    void _t; void _s; void _m; void _r;
    // Any content change sends the working copy back to draft. The published version stays live until re-published.
    const wasLive = !!current.publishedAt;
    await tx.update(entries).set({
      ...fields,
      status: 'draft',
      version: current.version + 1,
      updatedBy: actor.id,
      updatedAt: new Date(),
      hasUnpublishedChanges: wasLive ? true : current.hasUnpublishedChanges,
    }).where(eq(entries.id, id));
    await writeChildren(tx, id, patch);
    const full = await loadFull(id, tx);
    await addRevision(tx, full, actor, note || 'Edited');
    await audit(tx, actor.id, 'entry.update', 'entry', id, { version: full.version, fields: Object.keys(patch) });
    return full;
  });
}

const TRANSITIONS: Record<string, { from: Status[]; to: Status; role: 'editor' | 'reviewer' | 'publisher' }> = {
  submit: { from: ['draft'], to: 'in_review', role: 'editor' },
  approve: { from: ['in_review'], to: 'approved', role: 'reviewer' },
  reject: { from: ['in_review', 'approved'], to: 'draft', role: 'reviewer' },
  publish: { from: ['approved'], to: 'published', role: 'publisher' },
  unpublish: { from: ['published'], to: 'approved', role: 'publisher' },
  archive: { from: ['draft', 'in_review', 'approved', 'published'], to: 'archived', role: 'publisher' },
  restore: { from: ['archived'], to: 'draft', role: 'publisher' },
};
export type Transition = keyof typeof TRANSITIONS;
export const TRANSITION_NAMES = Object.keys(TRANSITIONS) as Transition[];

/** Publication rule: every non-illustrative entry must cite at least one source and have an English or original-language title. */
export function publishBlockers(full: FullEntry): string[] {
  const issues: string[] = [];
  if (full.kind !== 'welcome' && !full.isIllustrative && full.sources.length === 0) issues.push('Cite at least one source before publishing');
  if (!full.translations.some((t) => t.locale === 'en' || t.locale === full.originalLocale)) issues.push('Add an English or original-language version');
  const blockedMedia = full.media.filter((m) => m.permission === 'pending' || m.permission === 'restricted');
  if (blockedMedia.length) issues.push(`${blockedMedia.length} attached media item(s) lack cleared permission and will be hidden`);
  return issues;
}

export async function transitionEntry(actor: AuthUser, id: string, action: Transition, opts: { note?: string; verification?: string } = {}) {
  const rule = TRANSITIONS[action];
  if (!rule) throw badRequest('Unknown action');
  if (!atLeast(actor, rule.role)) throw forbidden(`"${action}" requires the ${rule.role} role or higher`);
  guardVerification(actor, opts.verification);
  return db.transaction(async (tx) => {
    const [current] = await tx.select().from(entries).where(eq(entries.id, id)).for('update');
    if (!current) throw notFound('Entry');
    if (!rule.from.includes(current.status)) {
      throw new ApiError(409, 'invalid_transition', `Cannot ${action} an entry that is ${current.status.replace('_', ' ')}`);
    }
    if (action === 'approve' && current.updatedBy === actor.id && current.createdBy === actor.id && actor.role !== 'admin') {
      throw forbidden('Someone other than the author must approve this entry');
    }
    const now = new Date();
    const set: Partial<typeof entries.$inferInsert> = { status: rule.to, updatedAt: now };
    if (action === 'submit') set.submittedBy = actor.id;
    if (action === 'approve' || action === 'reject') Object.assign(set, { reviewedBy: actor.id, reviewedAt: now, reviewNote: opts.note ?? null });
    if (action === 'approve' && opts.verification) set.verification = opts.verification as typeof current.verification;

    if (action === 'publish') {
      const full = await loadFull(id, tx);
      const blockers = publishBlockers(full).filter((b) => !b.includes('will be hidden'));
      if (blockers.length) throw new ApiError(422, 'not_publishable', blockers.join('. '), blockers);
      Object.assign(set, { publishedBy: actor.id, publishedAt: now, publishedVersion: current.version, hasUnpublishedChanges: false });
      await tx.update(entries).set(set).where(eq(entries.id, id));
      const fresh = await loadFull(id, tx);
      const snap = snapshotOf(fresh);
      const text = searchTextOf(fresh);
      const row = {
        slug: fresh.slug, section: fresh.section, kind: fresh.kind, version: fresh.version, regions: fresh.regions, tags: fresh.tags,
        startYear: fresh.startYear, latitude: fresh.latitude, longitude: fresh.longitude, featured: fresh.featured, sortOrder: fresh.sortOrder,
        data: snap, searchText: text, search: sql`to_tsvector('simple', ${text})`, publishedAt: now,
      };
      await tx.insert(publishedEntries).values({ entryId: id, ...row }).onConflictDoUpdate({ target: publishedEntries.entryId, set: row });
    } else {
      if (action === 'unpublish' || action === 'archive') {
        await tx.delete(publishedEntries).where(eq(publishedEntries.entryId, id));
        set.publishedAt = null;
        set.hasUnpublishedChanges = false;
      }
      await tx.update(entries).set(set).where(eq(entries.id, id));
    }
    const full = await loadFull(id, tx);
    await addRevision(tx, full, actor, opts.note ? `${action}: ${opts.note}` : action);
    await audit(tx, actor.id, `entry.${action}`, 'entry', id, { from: current.status, to: rule.to, note: opts.note });
    return full;
  });
}

export async function deleteEntry(actor: AuthUser, id: string) {
  if (!atLeast(actor, 'publisher')) throw forbidden('Only publishers and admins can delete entries');
  await db.transaction(async (tx) => {
    const [e] = await tx.select({ slug: entries.slug, status: entries.status }).from(entries).where(eq(entries.id, id));
    if (!e) throw notFound('Entry');
    if (e.status === 'published' && actor.role !== 'admin') throw forbidden('Unpublish or archive this entry before deleting it');
    await tx.delete(entries).where(eq(entries.id, id));
    await audit(tx, actor.id, 'entry.delete', 'entry', id, { slug: e.slug });
  });
}

export async function restoreRevision(actor: AuthUser, id: string, revisionId: string) {
  const [rev] = await db.select().from(revisions).where(and(eq(revisions.id, revisionId), eq(revisions.entryId, id)));
  if (!rev) throw notFound('Revision');
  const s = rev.snapshot as ReturnType<typeof snapshotOf>;
  const translations = Object.entries(s.translations as Record<string, Record<string, unknown>>).map(([locale, t]) => ({ locale, ...t }));
  const existingMedia = s.mediaIds.length ? await db.select({ id: media.id }).from(media).where(inArray(media.id, s.mediaIds.map((m) => m.id))) : [];
  const existingRel = s.relationIds.length ? await db.select({ id: entries.id }).from(entries).where(inArray(entries.id, s.relationIds.map((r) => r.id))) : [];
  const existingSrc = s.sources.length ? await db.select({ id: sources.id }).from(sources).where(inArray(sources.id, s.sources.map((x) => x.id))) : [];
  const keep = (ids: { id: string }[]) => new Set(ids.map((x) => x.id));
  const km = keep(existingMedia), kr = keep(existingRel), ks = keep(existingSrc);
  return updateEntry(actor, id, {
    section: s.section as EntryInput['section'], kind: s.kind, nature: s.nature as EntryInput['nature'], verification: atLeast(actor, 'reviewer') ? s.verification as EntryInput['verification'] : undefined,
    originalLocale: s.originalLocale as EntryInput['originalLocale'], regions: s.regions, period: s.period, dateLabel: s.dateLabel,
    startYear: s.startYear, endYear: s.endYear, latitude: s.latitude, longitude: s.longitude, tags: s.tags, attributes: s.attributes as Record<string, unknown>,
    isIllustrative: s.isIllustrative, featured: s.featured, sortOrder: s.sortOrder,
    translations: translations as EntryInput['translations'],
    sources: s.sources.filter((x) => ks.has(x.id)).map((x) => ({ sourceId: x.id, locator: x.locator, claim: x.claim })),
    media: s.mediaIds.filter((m) => km.has(m.id)).map((m) => ({ mediaId: m.id, role: m.role as 'gallery' })),
    relations: s.relationIds.filter((r) => kr.has(r.id)).map((r) => ({ toId: r.id, relation: r.relation })),
  }, `Restored from version ${rev.version}`);
}
