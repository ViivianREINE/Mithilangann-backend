import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import { db, schema } from '../db/client.js';
import { ApiError, asyncHandler, badRequest, conflict, notFound, pageMeta, paginate, parse } from '../lib/http.js';
import { authenticate, hashPassword, requireRole } from '../lib/auth.js';
import { audit } from '../lib/audit.js';
import { config } from '../lib/config.js';
import { putFile, removeFile, sniffMime } from '../lib/storage.js';
import { ROLES, SECTION_KEYS, STATUSES } from '../lib/taxonomy.js';
import { entryInput, entryPatch, externalMediaInput, mediaMetaInput, sourceInput } from '../services/validation.js';
import {
  createEntry, deleteEntry, loadFull, publishBlockers, restoreRevision, snapshotOf, transitionEntry, TRANSITION_NAMES, updateEntry, type Transition,
} from '../services/entries.js';
import { publicMedia, resolveMedia } from '../services/publicRead.js';

const { entries, entryTranslations, sources, media, revisions, auditLogs, users, entrySources, entryMedia, publishedEntries } = schema;
export const adminRouter = Router();
adminRouter.use(authenticate);
adminRouter.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

const uuid = (v: unknown) => parse(z.string().uuid(), v);

/* ----------------------------- Dashboard ----------------------------- */
adminRouter.get('/dashboard', asyncHandler(async (_req, res) => {
  const [byStatus, bySection, mediaStats, recent, activity, incomplete, live] = await Promise.all([
    db.select({ status: entries.status, count: sql<number>`count(*)::int` }).from(entries).groupBy(entries.status),
    db.select({ section: entries.section, count: sql<number>`count(*)::int` }).from(entries).groupBy(entries.section),
    db.select({ kind: media.kind, permission: media.permission, count: sql<number>`count(*)::int` }).from(media).groupBy(media.kind, media.permission),
    db.select({ id: entries.id, slug: entries.slug, section: entries.section, status: entries.status, updatedAt: entries.updatedAt, title: entryTranslations.title })
      .from(entries).leftJoin(entryTranslations, and(eq(entryTranslations.entryId, entries.id), eq(entryTranslations.locale, 'en')))
      .orderBy(desc(entries.updatedAt)).limit(8),
    db.select({ id: auditLogs.id, action: auditLogs.action, entityId: auditLogs.entityId, createdAt: auditLogs.createdAt, actor: users.name, meta: auditLogs.meta })
      .from(auditLogs).leftJoin(users, eq(auditLogs.actorId, users.id)).orderBy(desc(auditLogs.createdAt)).limit(12),
    db.execute(sql`
      SELECT
        count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM entry_sources s WHERE s.entry_id = e.id))::int AS no_sources,
        count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM entry_translations t WHERE t.entry_id = e.id AND t.locale = 'hi'))::int AS no_hindi,
        count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM entry_translations t WHERE t.entry_id = e.id AND t.locale IN ('mai','anp')))::int AS no_native,
        count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM entry_media m WHERE m.entry_id = e.id))::int AS no_media,
        count(*) FILTER (WHERE e.verification IN ('unverified','source_cited'))::int AS awaiting_review,
        count(*)::int AS total
      FROM entries e WHERE e.status <> 'archived'`),
    db.select({ count: sql<number>`count(*)::int` }).from(publishedEntries),
  ]);
  const status = Object.fromEntries(STATUSES.map((s) => [s, byStatus.find((b) => b.status === s)?.count ?? 0]));
  res.json({ data: {
    status, livePublic: live[0].count, bySection, media: mediaStats, recent, activity,
    completeness: (incomplete as unknown as { rows: Record<string, number>[] }).rows[0],
  } });
}));

/* ----------------------------- Entries ----------------------------- */
const entryListQuery = z.object({
  section: z.enum(SECTION_KEYS).optional(), kind: z.string().max(40).optional(), status: z.enum(STATUSES).optional(),
  verification: z.string().max(40).optional(), q: z.string().max(200).optional(), page: z.string().optional(), pageSize: z.string().optional(),
  sort: z.enum(['updated', 'title', 'section']).optional(),
});

adminRouter.get('/entries', asyncHandler(async (req, res) => {
  const q = parse(entryListQuery, req.query);
  const p = paginate(q, 100);
  const where: SQL[] = [];
  if (q.section) where.push(eq(entries.section, q.section));
  if (q.kind) where.push(eq(entries.kind, q.kind));
  if (q.status) where.push(eq(entries.status, q.status));
  if (q.verification) where.push(sql`${entries.verification}::text = ${q.verification}`);
  if (q.q) {
    const like = `%${q.q.replace(/[%_\\]/g, (c) => '\\' + c)}%`;
    where.push(or(ilike(entries.slug, like), sql`EXISTS (SELECT 1 FROM entry_translations t WHERE t.entry_id = ${entries.id} AND (t.title ILIKE ${like} OR t.summary ILIKE ${like}))`)!);
  }
  const cond = where.length ? and(...where) : undefined;
  const title = sql<string>`(SELECT t.title FROM entry_translations t WHERE t.entry_id = ${entries.id} ORDER BY (t.locale = 'en') DESC LIMIT 1)`;
  const order = q.sort === 'title' ? [asc(title)] : q.sort === 'section' ? [asc(entries.section), asc(entries.sortOrder)] : [desc(entries.updatedAt)];
  const [rows, [{ count }]] = await Promise.all([
    db.select({
      id: entries.id, slug: entries.slug, section: entries.section, kind: entries.kind, status: entries.status, verification: entries.verification,
      version: entries.version, publishedVersion: entries.publishedVersion, hasUnpublishedChanges: entries.hasUnpublishedChanges,
      isIllustrative: entries.isIllustrative, updatedAt: entries.updatedAt, title,
      locales: sql<string[]>`(SELECT array_agg(t.locale::text) FROM entry_translations t WHERE t.entry_id = ${entries.id})`,
      sourceCount: sql<number>`(SELECT count(*)::int FROM entry_sources s WHERE s.entry_id = ${entries.id})`,
      mediaCount: sql<number>`(SELECT count(*)::int FROM entry_media m WHERE m.entry_id = ${entries.id})`,
      isLive: sql<boolean>`EXISTS (SELECT 1 FROM published_entries pe WHERE pe.entry_id = ${entries.id})`,
    }).from(entries).where(cond).orderBy(...order).limit(p.pageSize).offset(p.offset),
    db.select({ count: sql<number>`count(*)::int` }).from(entries).where(cond),
  ]);
  res.json({ data: rows, meta: pageMeta(p.page, p.pageSize, count) });
}));

adminRouter.post('/entries', asyncHandler(async (req, res) => {
  const input = parse(entryInput, req.body);
  res.status(201).json({ data: await createEntry(req.user!, input) });
}));

adminRouter.get('/entries/:id', asyncHandler(async (req, res) => {
  const full = await loadFull(uuid(req.params.id));
  const [live] = await db.select({ version: publishedEntries.version, publishedAt: publishedEntries.publishedAt }).from(publishedEntries).where(eq(publishedEntries.entryId, full.id));
  res.json({ data: { ...full, live: live ?? null, publishBlockers: publishBlockers(full), allowedActions: TRANSITION_NAMES } });
}));

adminRouter.patch('/entries/:id', asyncHandler(async (req, res) => {
  const patch = parse(entryPatch, req.body);
  res.json({ data: await updateEntry(req.user!, uuid(req.params.id), patch, typeof req.body?.revisionNote === 'string' ? req.body.revisionNote.slice(0, 300) : undefined) });
}));

adminRouter.delete('/entries/:id', asyncHandler(async (req, res) => {
  await deleteEntry(req.user!, uuid(req.params.id));
  res.status(204).end();
}));

adminRouter.post('/entries/:id/:action', asyncHandler(async (req, res, next) => {
  const action = req.params.action as Transition;
  if (!TRANSITION_NAMES.includes(action)) return next();
  const body = parse(z.object({ note: z.string().max(2000).optional(), verification: z.string().optional() }), req.body ?? {});
  res.json({ data: await transitionEntry(req.user!, uuid(req.params.id), action, body) });
}));

/** Preview renders the working copy in the exact public shape, so editors see what readers will see. */
adminRouter.get('/entries/:id/preview', asyncHandler(async (req, res) => {
  const full = await loadFull(uuid(req.params.id));
  const snap = snapshotOf(full);
  const mediaMap = await resolveMedia(snap.mediaIds.map((m) => m.id));
  const { mediaIds, relationIds, ...rest } = snap;
  void relationIds;
  res.json({ data: { ...rest, preview: true, status: full.status, media: mediaIds.filter((m) => mediaMap.has(m.id)).map((m) => publicMedia(mediaMap.get(m.id)!, m.role)), related: [], more: [] } });
}));

adminRouter.get('/entries/:id/revisions', asyncHandler(async (req, res) => {
  const rows = await db.select({ id: revisions.id, version: revisions.version, status: revisions.status, note: revisions.note, createdAt: revisions.createdAt, author: users.name, snapshot: revisions.snapshot })
    .from(revisions).leftJoin(users, eq(revisions.createdBy, users.id)).where(eq(revisions.entryId, uuid(req.params.id))).orderBy(desc(revisions.createdAt));
  res.json({ data: rows });
}));

adminRouter.post('/entries/:id/revisions/:revisionId/restore', asyncHandler(async (req, res) => {
  res.json({ data: await restoreRevision(req.user!, uuid(req.params.id), uuid(req.params.revisionId)) });
}));

/* ----------------------------- Sources ----------------------------- */
adminRouter.get('/sources', asyncHandler(async (req, res) => {
  const q = parse(z.object({ q: z.string().max(200).optional(), type: z.string().max(40).optional(), verification: z.string().max(40).optional(), page: z.string().optional(), pageSize: z.string().optional() }), req.query);
  const p = paginate(q, 200);
  const where: SQL[] = [];
  if (q.q) { const like = `%${q.q}%`; where.push(or(ilike(sources.title, like), ilike(sources.author, like), ilike(sources.institution, like), ilike(sources.url, like))!); }
  if (q.type) where.push(sql`${sources.sourceType}::text = ${q.type}`);
  if (q.verification) where.push(sql`${sources.verification}::text = ${q.verification}`);
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ count }]] = await Promise.all([
    db.select({ source: sources, usage: sql<number>`(SELECT count(*)::int FROM entry_sources es WHERE es.source_id = ${sources.id})` })
      .from(sources).where(cond).orderBy(asc(sources.title)).limit(p.pageSize).offset(p.offset),
    db.select({ count: sql<number>`count(*)::int` }).from(sources).where(cond),
  ]);
  res.json({ data: rows.map((r) => ({ ...r.source, usage: r.usage })), meta: pageMeta(p.page, p.pageSize, count) });
}));

adminRouter.get('/sources/:id', asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const [s] = await db.select().from(sources).where(eq(sources.id, id));
  if (!s) throw notFound('Source');
  const usedBy = await db.select({ id: entries.id, slug: entries.slug, status: entries.status }).from(entrySources).innerJoin(entries, eq(entrySources.entryId, entries.id)).where(eq(entrySources.sourceId, id));
  res.json({ data: { ...s, usedBy } });
}));

adminRouter.post('/sources', asyncHandler(async (req, res) => {
  const input = parse(sourceInput, req.body);
  if (['community_reviewed', 'expert_verified'].includes(input.verification) && req.user!.role === 'editor') throw badRequest('Only reviewers can verify sources');
  const [row] = await db.insert(sources).values({ ...input, createdBy: req.user!.id }).returning();
  await audit(db, req.user!.id, 'source.create', 'source', row.id, { title: row.title });
  res.status(201).json({ data: row });
}));

adminRouter.put('/sources/:id', asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const input = parse(sourceInput, req.body);
  const reviewer = req.user!.role !== 'editor';
  if (!reviewer && ['community_reviewed', 'expert_verified'].includes(input.verification)) throw badRequest('Only reviewers can verify sources');
  const [row] = await db.update(sources).set({ ...input, updatedAt: new Date(), ...(reviewer && input.verification !== 'unverified' ? { reviewedBy: req.user!.id, lastReviewedAt: new Date() } : {}) })
    .where(eq(sources.id, id)).returning();
  if (!row) throw notFound('Source');
  await audit(db, req.user!.id, 'source.update', 'source', id, { title: row.title });
  res.json({ data: row });
}));

adminRouter.delete('/sources/:id', requireRole('publisher'), asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(entrySources).where(eq(entrySources.sourceId, id));
  if (count > 0) throw conflict(`This source is cited by ${count} entr${count === 1 ? 'y' : 'ies'}. Remove the citations first.`);
  const [row] = await db.delete(sources).where(eq(sources.id, id)).returning({ id: sources.id });
  if (!row) throw notFound('Source');
  await audit(db, req.user!.id, 'source.delete', 'source', id, {});
  res.status(204).end();
}));

/* ----------------------------- Media ----------------------------- */
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/flac'];
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: Math.max(config.MAX_AUDIO_MB, config.MAX_IMAGE_MB) * 1024 * 1024, files: 1 } });

adminRouter.get('/media', asyncHandler(async (req, res) => {
  const q = parse(z.object({ kind: z.string().max(20).optional(), permission: z.string().max(30).optional(), q: z.string().max(200).optional(), page: z.string().optional(), pageSize: z.string().optional() }), req.query);
  const p = paginate(q, 200);
  const where: SQL[] = [];
  if (q.kind) where.push(sql`${media.kind}::text = ${q.kind}`);
  if (q.permission) where.push(sql`${media.permission}::text = ${q.permission}`);
  if (q.q) { const like = `%${q.q}%`; where.push(or(ilike(media.title, like), ilike(media.creator, like), ilike(media.caption, like))!); }
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ count }]] = await Promise.all([
    db.select({ m: media, usage: sql<number>`(SELECT count(*)::int FROM entry_media em WHERE em.media_id = ${media.id})` })
      .from(media).where(cond).orderBy(desc(media.createdAt)).limit(p.pageSize).offset(p.offset),
    db.select({ count: sql<number>`count(*)::int` }).from(media).where(cond),
  ]);
  res.json({ data: rows.map((r) => ({ ...r.m, usage: r.usage })), meta: pageMeta(p.page, p.pageSize, count) });
}));

adminRouter.post('/media/upload', upload.single('file'), asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) throw badRequest('Attach a file in the "file" field');
  const meta = parse(mediaMetaInput, JSON.parse(String(req.body.meta ?? '{}')));
  const sniffed = sniffMime(file.buffer);
  const kind = sniffed && IMAGE_TYPES.includes(sniffed) ? 'image' : sniffed && AUDIO_TYPES.includes(sniffed) ? 'audio' : sniffed === 'application/pdf' ? 'document' : null;
  if (!kind) throw new ApiError(415, 'unsupported_type', 'Only JPEG, PNG, WebP images, MP3/WAV/OGG/M4A/FLAC audio and PDF documents are accepted');
  const limitMb = kind === 'image' ? config.MAX_IMAGE_MB : config.MAX_AUDIO_MB;
  if (file.size > limitMb * 1024 * 1024) throw new ApiError(413, 'file_too_large', `${kind} files must be under ${limitMb} MB`);
  if (kind === 'image' && !meta.altText) throw badRequest('Images need alt text');
  const stored = await putFile(file.buffer, file.originalname, sniffed!);
  const [row] = await db.insert(media).values({ ...meta, kind, url: stored.url, storageKey: stored.key, mimeType: sniffed, bytes: file.size, createdBy: req.user!.id }).returning();
  await audit(db, req.user!.id, 'media.upload', 'media', row.id, { title: row.title, kind, bytes: file.size });
  res.status(201).json({ data: row });
}));

adminRouter.post('/media/external', asyncHandler(async (req, res) => {
  const input = parse(externalMediaInput, req.body);
  const [row] = await db.insert(media).values({ ...input, createdBy: req.user!.id }).returning();
  await audit(db, req.user!.id, 'media.create', 'media', row.id, { title: row.title, kind: row.kind });
  res.status(201).json({ data: row });
}));

adminRouter.put('/media/:id', asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const input = parse(mediaMetaInput, req.body);
  const [row] = await db.update(media).set({ ...input, updatedAt: new Date() }).where(eq(media.id, id)).returning();
  if (!row) throw notFound('Media');
  await audit(db, req.user!.id, 'media.update', 'media', id, { permission: row.permission });
  res.json({ data: row });
}));

adminRouter.delete('/media/:id', requireRole('publisher'), asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(entryMedia).where(eq(entryMedia.mediaId, id));
  if (count > 0) throw conflict(`This media item is attached to ${count} entr${count === 1 ? 'y' : 'ies'}. Detach it first.`);
  const [row] = await db.delete(media).where(eq(media.id, id)).returning();
  if (!row) throw notFound('Media');
  await removeFile(row.storageKey);
  await audit(db, req.user!.id, 'media.delete', 'media', id, { title: row.title });
  res.status(204).end();
}));

/* ----------------------------- Users (admin) ----------------------------- */
adminRouter.get('/users', requireRole('admin'), asyncHandler(async (_req, res) => {
  const rows = await db.select({ id: users.id, email: users.email, name: users.name, role: users.role, active: users.active, lastLoginAt: users.lastLoginAt, createdAt: users.createdAt }).from(users).orderBy(asc(users.name));
  res.json({ data: rows });
}));

const strongPassword = z.string().min(12, 'Use at least 12 characters').max(200).regex(/[A-Za-z]/, 'Include a letter').regex(/[0-9]/, 'Include a number');
adminRouter.post('/users', requireRole('admin'), asyncHandler(async (req, res) => {
  const input = parse(z.object({ email: z.string().email().max(200), name: z.string().trim().min(1).max(120), role: z.enum(ROLES), password: strongPassword }), req.body);
  const [row] = await db.insert(users).values({ email: input.email.toLowerCase(), name: input.name, role: input.role, passwordHash: await hashPassword(input.password) })
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role, active: users.active });
  await audit(db, req.user!.id, 'user.create', 'user', row.id, { role: row.role });
  res.status(201).json({ data: row });
}));

adminRouter.patch('/users/:id', requireRole('admin'), asyncHandler(async (req, res) => {
  const id = uuid(req.params.id);
  const input = parse(z.object({ name: z.string().trim().min(1).max(120).optional(), role: z.enum(ROLES).optional(), active: z.boolean().optional(), password: strongPassword.optional() }), req.body);
  if (id === req.user!.id && (input.role && input.role !== 'admin' || input.active === false)) throw badRequest('You cannot demote or disable your own account');
  const { password, ...rest } = input;
  const [row] = await db.update(users).set({ ...rest, ...(password ? { passwordHash: await hashPassword(password) } : {}) }).where(eq(users.id, id))
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role, active: users.active });
  if (!row) throw notFound('User');
  await audit(db, req.user!.id, 'user.update', 'user', id, { fields: Object.keys(input).filter((k) => k !== 'password'), passwordChanged: !!password });
  res.json({ data: row });
}));

/* ----------------------------- Audit ----------------------------- */
adminRouter.get('/audit', requireRole('reviewer'), asyncHandler(async (req, res) => {
  const q = parse(z.object({ entityId: z.string().max(80).optional(), action: z.string().max(60).optional(), page: z.string().optional(), pageSize: z.string().optional() }), req.query);
  const p = paginate(q, 200);
  const where: SQL[] = [];
  if (q.entityId) where.push(eq(auditLogs.entityId, q.entityId));
  if (q.action) where.push(ilike(auditLogs.action, `${q.action}%`));
  const cond = where.length ? and(...where) : undefined;
  const [rows, [{ count }]] = await Promise.all([
    db.select({ id: auditLogs.id, action: auditLogs.action, entityType: auditLogs.entityType, entityId: auditLogs.entityId, meta: auditLogs.meta, createdAt: auditLogs.createdAt, actor: users.name })
      .from(auditLogs).leftJoin(users, eq(auditLogs.actorId, users.id)).where(cond).orderBy(desc(auditLogs.createdAt)).limit(p.pageSize).offset(p.offset),
    db.select({ count: sql<number>`count(*)::int` }).from(auditLogs).where(cond),
  ]);
  res.json({ data: rows, meta: pageMeta(p.page, p.pageSize, count) });
}));

/** Lightweight lookup used by the CMS relation picker. */
adminRouter.get('/lookup/entries', asyncHandler(async (req, res) => {
  const q = parse(z.object({ q: z.string().max(100).optional(), ids: z.string().max(4000).optional() }), req.query);
  const where: SQL[] = [];
  if (q.ids) where.push(inArray(entries.id, q.ids.split(',').filter((x) => /^[0-9a-f-]{36}$/.test(x))));
  if (q.q) where.push(or(ilike(entries.slug, `%${q.q}%`), sql`EXISTS (SELECT 1 FROM entry_translations t WHERE t.entry_id = ${entries.id} AND t.title ILIKE ${'%' + q.q + '%'})`)!);
  const rows = await db.select({ id: entries.id, slug: entries.slug, section: entries.section, kind: entries.kind, status: entries.status,
    title: sql<string>`(SELECT t.title FROM entry_translations t WHERE t.entry_id = ${entries.id} ORDER BY (t.locale = 'en') DESC LIMIT 1)` })
    .from(entries).where(where.length ? and(...where) : undefined).orderBy(asc(entries.slug)).limit(30);
  res.json({ data: rows });
}));
