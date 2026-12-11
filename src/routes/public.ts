import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, paginate, pageMeta, parse } from '../lib/http.js';
import { SECTIONS, LOCALES, LIFE_STAGES, NATURES, VERIFICATION } from '../lib/taxonomy.js';
import { getPublished, listPublished, places, sectionCounts } from '../services/publicRead.js';

export const publicRouter = Router();

// Public data is cacheable at the edge for a short time; publishing shows up within a minute.
publicRouter.use((_req, res, next) => { res.set('Cache-Control', 'public, max-age=30, stale-while-revalidate=60'); next(); });

publicRouter.get('/taxonomy', (_req, res) => {
  res.json({ data: { sections: SECTIONS, locales: LOCALES, lifeStages: LIFE_STAGES, natures: NATURES, verification: VERIFICATION } });
});

publicRouter.get('/sections', asyncHandler(async (_req, res) => {
  const counts = await sectionCounts();
  res.json({
    data: SECTIONS.map((s) => ({
      ...s,
      total: counts.filter((c) => c.section === s.key).reduce((a, c) => a + c.count, 0),
      kindCounts: Object.fromEntries(counts.filter((c) => c.section === s.key).map((c) => [c.kind, c.count])),
    })),
  });
}));

const listQuery = z.object({
  section: z.string().max(40).optional(),
  kind: z.string().max(200).optional(),
  q: z.string().max(200).optional(),
  region: z.string().max(80).optional(),
  tag: z.string().max(60).optional(),
  featured: z.enum(['true', 'false']).optional(),
  sort: z.enum(['order', 'chronological', 'recent', 'title']).optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
});

publicRouter.get('/entries', asyncHandler(async (req, res) => {
  const q = parse(listQuery, req.query);
  const p = paginate(q, 100);
  const { items, total } = await listPublished({ ...q, featured: q.featured === 'true', ...p });
  res.json({ data: items, meta: pageMeta(p.page, p.pageSize, total) });
}));

publicRouter.get('/search', asyncHandler(async (req, res) => {
  const q = parse(listQuery.extend({ q: z.string().trim().min(1).max(200) }), req.query);
  const p = paginate(q, 50);
  const { items, total } = await listPublished({ ...q, featured: false, ...p });
  res.json({ data: items, meta: { ...pageMeta(p.page, p.pageSize, total), query: q.q } });
}));

publicRouter.get('/entries/:slug', asyncHandler(async (req, res) => {
  const slug = parse(z.string().regex(/^[a-z0-9-]{1,120}$/), req.params.slug);
  res.json({ data: await getPublished(slug) });
}));

publicRouter.get('/timeline', asyncHandler(async (_req, res) => {
  const { items } = await listPublished({ section: 'origins', sort: 'chronological', page: 1, pageSize: 200, offset: 0 });
  res.json({ data: items.filter((i) => i.startYear != null) });
}));

publicRouter.get('/places', asyncHandler(async (_req, res) => { res.json(await places()); }));

publicRouter.get('/calendar', asyncHandler(async (_req, res) => {
  const { items } = await listPublished({ section: 'festivals', page: 1, pageSize: 200, offset: 0 });
  const MONTHS = ['Baisakh', 'Jeth', 'Asadh', 'Saon', 'Bhado', 'Aasin', 'Kartik', 'Agahan', 'Poos', 'Magh', 'Phagun', 'Chait'];
  const monthIndex = (i: (typeof items)[number]) => {
    const m = String((i.attributes as Record<string, unknown>)?.month ?? '');
    const idx = MONTHS.findIndex((x) => m.toLowerCase().startsWith(x.toLowerCase()));
    return idx < 0 ? 99 : idx;
  };
  res.json({ data: { months: MONTHS, festivals: items.sort((a, b) => monthIndex(a) - monthIndex(b)) } });
}));
