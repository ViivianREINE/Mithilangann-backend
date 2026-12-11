import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { pool } from '../src/db/client.js';
import { runMigrations } from '../src/db/migrate.js';
import { createApp } from '../src/app.js';
import { seed } from '../src/seed/index.js';

const app = createApp();
const PW = process.env.SEED_DEV_PASSWORD ?? 'MithilaDev#2026';
const tokens: Record<string, string> = {};
const auth = (role: string) => ({ Authorization: `Bearer ${tokens[role]}` });

beforeAll(async () => {
  await pool.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;');
  await runMigrations();
  await seed({ publish: true, log: () => undefined });
  for (const role of ['admin', 'publisher', 'reviewer', 'editor']) {
    const r = await request(app).post('/api/v1/auth/login').send({ email: `${role}@mithilangan.local`, password: PW });
    expect(r.status).toBe(200);
    tokens[role] = r.body.data.token;
  }
});
afterAll(async () => { await pool.end(); });

const baseEntry = (slug: string) => ({
  slug, section: 'origins', kind: 'event', nature: 'historical', dateLabel: 'Test date', startYear: 1500,
  translations: [{ locale: 'en', title: `Test ${slug}`, summary: 'A test summary', body: 'Body text' }, { locale: 'mai', title: 'परीक्षण' }],
});

describe('public API', () => {
  it('reports health', async () => {
    const r = await request(app).get('/api/v1/health');
    expect(r.body).toMatchObject({ status: 'ok', database: 'up' });
  });
  it('lists all ten sections', async () => {
    const r = await request(app).get('/api/v1/public/sections');
    expect(r.body.data).toHaveLength(10);
    expect(r.body.data.every((s: { total: number }) => s.total > 0)).toBe(true);
  });
  it('paginates and filters entries', async () => {
    const r = await request(app).get('/api/v1/public/entries?section=festivals&pageSize=3');
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(3);
    expect(r.body.meta.total).toBeGreaterThan(3);
    expect(r.body.data.every((e: { section: string }) => e.section === 'festivals')).toBe(true);
  });
  it('searches Devanagari text', async () => {
    const r = await request(app).get('/api/v1/public/search').query({ q: 'छठ' });
    expect(r.body.data.map((e: { slug: string }) => e.slug)).toContain('chhath-puja');
  });
  it('rejects bad query params', async () => {
    const r = await request(app).get('/api/v1/public/entries?sort=evil');
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe('validation_failed');
  });
  it('returns full entry with media and sources', async () => {
    const r = await request(app).get('/api/v1/public/entries/chhath-puja');
    expect(r.body.data.sources.length).toBeGreaterThan(0);
    expect(r.body.data.media.some((m: { kind: string }) => m.kind === 'video_embed')).toBe(true);
    expect(r.body.data.translations.en.title).toBe('Chhath Puja');
  });
  it('never exposes draft or in-review entries', async () => {
    expect((await request(app).get('/api/v1/public/entries/sindurdan')).status).toBe(404);
    expect((await request(app).get('/api/v1/public/entries/jitiya')).status).toBe(404);
    const s = await request(app).get('/api/v1/public/search').query({ q: 'Jimutavahana' });
    expect(s.body.data).toHaveLength(0);
  });
  it('returns GeoJSON places and the calendar', async () => {
    const p = await request(app).get('/api/v1/public/places');
    expect(p.body.type).toBe('FeatureCollection');
    expect(p.body.features.length).toBeGreaterThan(5);
    const c = await request(app).get('/api/v1/public/calendar');
    expect(c.body.data.festivals[0].attributes.month).toBeTruthy();
  });
});

describe('authentication and authorization', () => {
  it('rejects wrong passwords with a generic message', async () => {
    const r = await request(app).post('/api/v1/auth/login').send({ email: 'admin@mithilangan.local', password: 'nope' });
    expect(r.status).toBe(401);
    expect(r.body.error.message).toBe('Email or password is incorrect');
  });
  it('requires auth for admin routes', async () => {
    expect((await request(app).get('/api/v1/admin/entries')).status).toBe(401);
  });
  it('sets an httpOnly cookie and requires the CMS header for cookie-based writes', async () => {
    const agent = request.agent(app);
    const login = await agent.post('/api/v1/auth/login').send({ email: 'editor@mithilangan.local', password: PW });
    expect(String(login.headers['set-cookie'])).toMatch(/HttpOnly/i);
    expect((await agent.get('/api/v1/auth/me')).body.data.user.role).toBe('editor');
    expect((await agent.post('/api/v1/admin/entries').send(baseEntry('csrf-test'))).status).toBe(403);
    expect((await agent.post('/api/v1/admin/entries').set('X-Mithilangan-Client', 'cms').send(baseEntry('csrf-test'))).status).toBe(201);
  });
  it('blocks editors from user management and publishing', async () => {
    expect((await request(app).get('/api/v1/admin/users').set(auth('editor'))).status).toBe(403);
    const list = await request(app).get('/api/v1/admin/entries?status=in_review').set(auth('editor'));
    const id = list.body.data[0].id;
    expect((await request(app).post(`/api/v1/admin/entries/${id}/approve`).set(auth('editor'))).status).toBe(403);
  });
});

describe('editorial workflow end to end', () => {
  let id = '';
  let sourceId = '';
  it('editor creates a draft with a source', async () => {
    const s = await request(app).post('/api/v1/admin/sources').set(auth('editor')).send({ title: 'Test monograph', author: 'A. Scholar', sourceType: 'book', year: '1999' });
    expect(s.status).toBe(201);
    sourceId = s.body.data.id;
    const r = await request(app).post('/api/v1/admin/entries').set(auth('editor')).send({ ...baseEntry('workflow-test'), sources: [{ sourceId, locator: 'p. 12' }] });
    expect(r.status).toBe(201);
    expect(r.body.data.status).toBe('draft');
    id = r.body.data.id;
  });
  it('rejects invalid data and wrong kind/section pairs', async () => {
    const r = await request(app).post('/api/v1/admin/entries').set(auth('editor')).send({ ...baseEntry('bad'), kind: 'festival' });
    expect(r.status).toBe(422);
    const dup = await request(app).post('/api/v1/admin/entries').set(auth('editor')).send(baseEntry('workflow-test'));
    expect(dup.status).toBe(409);
  });
  it('cannot publish before approval', async () => {
    const r = await request(app).post(`/api/v1/admin/entries/${id}/publish`).set(auth('publisher'));
    expect(r.status).toBe(409);
  });
  it('submit → approve → publish makes it public', async () => {
    expect((await request(app).post(`/api/v1/admin/entries/${id}/submit`).set(auth('editor'))).body.data.status).toBe('in_review');
    expect((await request(app).post(`/api/v1/admin/entries/${id}/approve`).set(auth('reviewer')).send({ note: 'ok' })).body.data.status).toBe('approved');
    expect((await request(app).get('/api/v1/public/entries/workflow-test')).status).toBe(404);
    expect((await request(app).post(`/api/v1/admin/entries/${id}/publish`).set(auth('publisher'))).body.data.status).toBe('published');
    const pub = await request(app).get('/api/v1/public/entries/workflow-test');
    expect(pub.status).toBe(200);
    expect(pub.body.data.translations.en.title).toBe('Test workflow-test');
  });
  it('edits create revisions while the live version stays until re-publication', async () => {
    const r = await request(app).patch(`/api/v1/admin/entries/${id}`).set(auth('editor'))
      .send({ translations: [{ locale: 'en', title: 'Edited title', summary: 's' }] });
    expect(r.body.data.status).toBe('draft');
    expect(r.body.data.hasUnpublishedChanges).toBe(true);
    expect((await request(app).get('/api/v1/public/entries/workflow-test')).body.data.translations.en.title).toBe('Test workflow-test');
    const revs = await request(app).get(`/api/v1/admin/entries/${id}/revisions`).set(auth('editor'));
    expect(revs.body.data.length).toBeGreaterThanOrEqual(5);
    await request(app).post(`/api/v1/admin/entries/${id}/submit`).set(auth('editor'));
    await request(app).post(`/api/v1/admin/entries/${id}/approve`).set(auth('reviewer'));
    await request(app).post(`/api/v1/admin/entries/${id}/publish`).set(auth('publisher'));
    expect((await request(app).get('/api/v1/public/entries/workflow-test')).body.data.translations.en.title).toBe('Edited title');
  });
  it('restores an earlier revision as a new draft', async () => {
    const revs = await request(app).get(`/api/v1/admin/entries/${id}/revisions`).set(auth('editor'));
    const first = revs.body.data[revs.body.data.length - 1];
    const r = await request(app).post(`/api/v1/admin/entries/${id}/revisions/${first.id}/restore`).set(auth('editor'));
    expect(r.body.data.translations.find((t: { locale: string }) => t.locale === 'en').title).toBe('Test workflow-test');
    expect(r.body.data.status).toBe('draft');
  });
  it('unpublish removes it from the public API', async () => {
    await request(app).post(`/api/v1/admin/entries/${id}/submit`).set(auth('editor'));
    await request(app).post(`/api/v1/admin/entries/${id}/approve`).set(auth('reviewer'));
    await request(app).post(`/api/v1/admin/entries/${id}/publish`).set(auth('publisher'));
    expect((await request(app).post(`/api/v1/admin/entries/${id}/unpublish`).set(auth('publisher'))).body.data.status).toBe('approved');
    expect((await request(app).get('/api/v1/public/entries/workflow-test')).status).toBe(404);
  });
  it('blocks publication without sources', async () => {
    const r = await request(app).post('/api/v1/admin/entries').set(auth('editor')).send(baseEntry('no-source-test'));
    const nid = r.body.data.id;
    await request(app).post(`/api/v1/admin/entries/${nid}/submit`).set(auth('editor'));
    await request(app).post(`/api/v1/admin/entries/${nid}/approve`).set(auth('reviewer'));
    const p = await request(app).post(`/api/v1/admin/entries/${nid}/publish`).set(auth('publisher'));
    expect(p.status).toBe(422);
    expect(p.body.error.code).toBe('not_publishable');
  });
  it('refuses to delete a cited source, and records an audit trail', async () => {
    expect((await request(app).delete(`/api/v1/admin/sources/${sourceId}`).set(auth('publisher'))).status).toBe(409);
    const a = await request(app).get(`/api/v1/admin/audit?entityId=${id}`).set(auth('reviewer'));
    const actions = a.body.data.map((x: { action: string }) => x.action);
    expect(actions).toEqual(expect.arrayContaining(['entry.create', 'entry.submit', 'entry.approve', 'entry.publish', 'entry.unpublish']));
  });
  it('dashboard reports real counts', async () => {
    const d = await request(app).get('/api/v1/admin/dashboard').set(auth('editor'));
    expect(d.body.data.status.published).toBeGreaterThan(50);
    expect(d.body.data.livePublic).toBe(d.body.data.status.published);
  });
});

describe('media', () => {
  const wav = () => {
    const b = Buffer.alloc(44 + 800);
    b.write('RIFF', 0); b.writeUInt32LE(36 + 800, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34);
    b.write('data', 36); b.writeUInt32LE(800, 40); return b;
  };
  it('uploads audio and serves it', async () => {
    const r = await request(app).post('/api/v1/admin/media/upload').set(auth('editor'))
      .field('meta', JSON.stringify({ title: 'Test tone', permission: 'permission_granted', creator: 'Test' })).attach('file', wav(), 'tone.wav');
    expect(r.status).toBe(201);
    expect(r.body.data.kind).toBe('audio');
    const path = new URL(r.body.data.url).pathname;
    const f = await request(app).get(path);
    expect(f.status).toBe(200);
    expect(f.headers['x-content-type-options']).toBe('nosniff');
  });
  it('rejects disguised files', async () => {
    const r = await request(app).post('/api/v1/admin/media/upload').set(auth('editor'))
      .field('meta', JSON.stringify({ title: 'x', altText: 'x' })).attach('file', Buffer.from('#!/bin/sh\necho hi'), 'photo.jpg');
    expect(r.status).toBe(415);
  });
  it('hides media whose permission is revoked', async () => {
    const entry = await request(app).get('/api/v1/public/entries/sikki-craft');
    const m = entry.body.data.media[0];
    expect(m).toBeTruthy();
    await request(app).put(`/api/v1/admin/media/${m.id}`).set(auth('reviewer')).send({ title: m.title, altText: m.altText, permission: 'restricted' });
    const after = await request(app).get('/api/v1/public/entries/sikki-craft');
    expect(after.body.data.media.find((x: { id: string }) => x.id === m.id)).toBeUndefined();
  });
});
