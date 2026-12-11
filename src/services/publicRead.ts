import { and, asc, desc, eq, inArray, notInArray, sql, type SQL } from 'drizzle-orm';
import { db, schema } from '../db/client.js';
import { notFound } from '../lib/http.js';

const { publishedEntries: P, media } = schema;
const HIDDEN_PERMISSIONS = ['pending', 'restricted'] as const;

type Snapshot = {
  slug: string; section: string; kind: string; translations: Record<string, Record<string, unknown>>;
  mediaIds: { id: string; role: string }[]; relationIds: { id: string; relation: string }[];
  [k: string]: unknown;
};

/** Media is resolved at read time so revoking a licence/permission hides it immediately everywhere. */
export async function resolveMedia(ids: string[]) {
  if (!ids.length) return new Map<string, typeof media.$inferSelect>();
  const rows = await db.select().from(media).where(and(inArray(media.id, ids), notInArray(media.permission, [...HIDDEN_PERMISSIONS])));
  return new Map(rows.map((r) => [r.id, r]));
}

export const publicMedia = (m: typeof media.$inferSelect, role?: string) => ({
  id: m.id, kind: m.kind, url: m.url, mimeType: m.mimeType, width: m.width, height: m.height, durationSec: m.durationSec,
  title: m.title, caption: m.caption, altText: m.altText, creator: m.creator, credit: m.credit, license: m.license,
  licenseUrl: m.licenseUrl, permission: m.permission, sourcePageUrl: m.sourcePageUrl, embedProvider: m.embedProvider,
  embedId: m.embedId, isIllustration: m.isIllustration, category: m.category, role,
});

function card(row: { data: unknown; publishedAt: Date }, mediaMap: Map<string, typeof media.$inferSelect>) {
  const d = row.data as Snapshot;
  const coverRef = d.mediaIds.find((m) => m.role === 'cover' && mediaMap.has(m.id))
    ?? d.mediaIds.find((m) => mediaMap.get(m.id)?.kind === 'image');
  const audioCount = d.mediaIds.filter((m) => { const k = mediaMap.get(m.id)?.kind; return k === 'audio' || k === 'video_embed'; }).length;
  const translations = Object.fromEntries(Object.entries(d.translations).map(([l, t]) => [l, { title: t.title, subtitle: t.subtitle, summary: t.summary }]));
  return {
    id: d.id, slug: d.slug, section: d.section, kind: d.kind, nature: d.nature, verification: d.verification,
    originalLocale: d.originalLocale, regions: d.regions, period: d.period, dateLabel: d.dateLabel, startYear: d.startYear,
    endYear: d.endYear, latitude: d.latitude, longitude: d.longitude, tags: d.tags, attributes: d.attributes,
    isIllustrative: d.isIllustrative, featured: d.featured, translations,
    cover: coverRef ? publicMedia(mediaMap.get(coverRef.id)!, 'cover') : null,
    mediaCount: { listen: audioCount },
    publishedAt: row.publishedAt,
  };
}

export interface ListQuery {
  section?: string; kind?: string; q?: string; region?: string; tag?: string; featured?: boolean;
  sort?: 'order' | 'chronological' | 'recent' | 'title'; page: number; pageSize: number; offset: number;
}

export async function listPublished(q: ListQuery) {
  const where: SQL[] = [];
  if (q.section) where.push(eq(P.section, q.section));
  if (q.kind) where.push(inArray(P.kind, q.kind.split(',')));
  if (q.region) where.push(sql`${q.region} = ANY(${P.regions})`);
  if (q.tag) where.push(sql`${q.tag} = ANY(${P.tags})`);
  if (q.featured) where.push(eq(P.featured, true));
  let rank: SQL | undefined;
  if (q.q) {
    const term = q.q.trim().slice(0, 200);
    where.push(sql`(${P.search} @@ websearch_to_tsquery('simple', ${term}) OR ${P.searchText} ILIKE ${'%' + term.replace(/[%_\\]/g, (c) => '\\' + c) + '%'})`);
    rank = sql`ts_rank(${P.search}, websearch_to_tsquery('simple', ${term}))`;
  }
  const cond = where.length ? and(...where) : undefined;
  const order = q.sort === 'chronological' ? [sql`${P.startYear} ASC NULLS LAST`, asc(P.sortOrder)]
    : q.sort === 'recent' ? [desc(P.publishedAt)]
      : q.sort === 'title' ? [sql`${P.data}->'translations'->'en'->>'title' ASC`]
        : rank ? [desc(rank), asc(P.sortOrder)] : [desc(P.featured), asc(P.sortOrder), asc(P.slug)];
  const [rows, [{ count }]] = await Promise.all([
    db.select({ data: P.data, publishedAt: P.publishedAt }).from(P).where(cond).orderBy(...order).limit(q.pageSize).offset(q.offset),
    db.select({ count: sql<number>`count(*)::int` }).from(P).where(cond),
  ]);
  const mediaMap = await resolveMedia(rows.flatMap((r) => (r.data as Snapshot).mediaIds.map((m) => m.id)));
  return { items: rows.map((r) => card(r, mediaMap)), total: count };
}

export async function getPublished(slug: string) {
  const [row] = await db.select().from(P).where(eq(P.slug, slug));
  if (!row) throw notFound('Entry');
  const d = row.data as Snapshot;
  const mediaMap = await resolveMedia(d.mediaIds.map((m) => m.id));
  const relIds = d.relationIds.map((r) => r.id);
  const related = relIds.length ? await db.select({ data: P.data, publishedAt: P.publishedAt }).from(P).where(inArray(P.entryId, relIds)) : [];
  // Also suggest siblings from the same section/kind so every page has onward paths.
  const siblings = await db.select({ data: P.data, publishedAt: P.publishedAt }).from(P)
    .where(and(eq(P.section, row.section), sql`${P.entryId} <> ${row.entryId}`, relIds.length ? notInArray(P.entryId, relIds) : undefined))
    .orderBy(sql`(${P.kind} = ${row.kind}) DESC`, asc(P.sortOrder)).limit(6);
  const relMedia = await resolveMedia([...related, ...siblings].flatMap((r) => (r.data as Snapshot).mediaIds.map((m) => m.id)));
  const { mediaIds, relationIds, ...rest } = d;
  void relationIds;
  return {
    ...rest,
    media: mediaIds.filter((m) => mediaMap.has(m.id)).map((m) => publicMedia(mediaMap.get(m.id)!, m.role)),
    related: related.map((r) => card(r, relMedia)),
    more: siblings.map((r) => card(r, relMedia)),
    publishedAt: row.publishedAt,
  };
}

export async function sectionCounts() {
  const rows = await db.select({ section: P.section, kind: P.kind, count: sql<number>`count(*)::int` }).from(P).groupBy(P.section, P.kind);
  return rows;
}

export async function places() {
  const rows = await db.select({ data: P.data, publishedAt: P.publishedAt }).from(P)
    .where(and(sql`${P.latitude} IS NOT NULL`, sql`${P.longitude} IS NOT NULL`)).orderBy(asc(P.sortOrder));
  const mediaMap = await resolveMedia(rows.flatMap((r) => (r.data as Snapshot).mediaIds.map((m) => m.id)));
  return {
    type: 'FeatureCollection' as const,
    features: rows.map((r) => {
      const c = card(r, mediaMap);
      return { type: 'Feature' as const, geometry: { type: 'Point' as const, coordinates: [c.longitude as number, c.latitude as number] }, properties: c };
    }),
  };
}
