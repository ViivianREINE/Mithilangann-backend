import { z } from 'zod';
import { LOCALES, NATURES, SECTION_KEYS, VERIFICATION, ALL_KINDS, kindAllowed } from '../lib/taxonomy.js';

const text = (max: number) => z.string().trim().max(max);
const optText = (max: number) => text(max).nullish().transform((v) => (v === '' ? null : v ?? null));

export const translationInput = z.object({
  locale: z.enum(LOCALES),
  title: text(300).min(1, 'Title is required'),
  subtitle: optText(300),
  summary: optText(2000),
  body: optText(60000),
  significance: optText(10000),
  regionalVariation: optText(10000),
  reviewed: z.boolean().optional().default(false),
  translatorNote: optText(2000),
});

export const entryBase = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens').max(120),
  section: z.enum(SECTION_KEYS),
  kind: z.string().refine((k) => ALL_KINDS.includes(k), 'Unknown kind'),
  nature: z.enum(NATURES).optional(),
  verification: z.enum(VERIFICATION).optional(),
  originalLocale: z.enum(LOCALES).optional(),
  regions: z.array(text(80)).max(30).optional(),
  period: optText(120),
  dateLabel: optText(120),
  startYear: z.number().int().min(-5000).max(3000).nullish(),
  endYear: z.number().int().min(-5000).max(3000).nullish(),
  latitude: z.number().min(-90).max(90).nullish(),
  longitude: z.number().min(-180).max(180).nullish(),
  tags: z.array(text(60)).max(40).optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
  editorialNotes: optText(10000),
  isIllustrative: z.boolean().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  translations: z.array(translationInput).min(1, 'At least one language version is required')
    .refine((t) => new Set(t.map((x) => x.locale)).size === t.length, 'Each language may appear once'),
  sources: z.array(z.object({ sourceId: z.string().uuid(), locator: optText(300), claim: optText(1000) })).max(50).optional(),
  media: z.array(z.object({ mediaId: z.string().uuid(), role: z.enum(['cover', 'gallery', 'audio', 'video', 'document']).default('gallery') })).max(60).optional(),
  relations: z.array(z.object({ toId: z.string().uuid(), relation: text(40).default('related') })).max(40).optional(),
});

export const entryInput = entryBase.superRefine((v, ctx) => {
  if (!kindAllowed(v.section, v.kind)) ctx.addIssue({ code: 'custom', path: ['kind'], message: `Kind "${v.kind}" does not belong to section "${v.section}"` });
  if (v.startYear != null && v.endYear != null && v.endYear < v.startYear) ctx.addIssue({ code: 'custom', path: ['endYear'], message: 'End year is before start year' });
});
export type EntryInput = z.infer<typeof entryBase>;

export const entryPatch = entryBase.partial().superRefine((v, ctx) => {
  if (v.section && v.kind && !kindAllowed(v.section, v.kind)) ctx.addIssue({ code: 'custom', path: ['kind'], message: `Kind "${v.kind}" does not belong to section "${v.section}"` });
});

export const sourceInput = z.object({
  title: text(500).min(1),
  author: optText(300),
  institution: optText(300),
  url: z.string().trim().url().max(2000).nullish().or(z.literal('').transform(() => null)),
  archivalRef: optText(500),
  sourceType: z.enum(['book', 'journal', 'archive', 'museum', 'government', 'encyclopedia', 'news', 'video', 'interview', 'website', 'manuscript']).default('website'),
  year: optText(20),
  notes: optText(5000),
  verification: z.enum(VERIFICATION).default('unverified'),
}).refine((s) => s.url || s.archivalRef || s.author || s.institution, { message: 'Give a URL, archival reference, author or institution', path: ['url'] });

export const mediaMetaInput = z.object({
  title: text(300).min(1),
  caption: optText(2000),
  altText: optText(1000),
  creator: optText(300),
  credit: optText(500),
  license: optText(120),
  licenseUrl: z.string().url().nullish().or(z.literal('').transform(() => null)),
  permission: z.enum(['public_domain', 'open_license', 'permission_granted', 'embed_only', 'pending', 'restricted']).default('pending'),
  sourcePageUrl: z.string().url().nullish().or(z.literal('').transform(() => null)),
  category: optText(80),
  isIllustration: z.boolean().default(false),
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
});

export const externalMediaInput = mediaMetaInput.extend({
  kind: z.enum(['image', 'video_embed', 'audio', 'document']),
  url: z.string().url().max(2000),
  embedProvider: z.enum(['youtube', 'vimeo', 'soundcloud', 'archive_org']).nullish(),
  embedId: z.string().regex(/^[A-Za-z0-9_-]{3,64}$/).nullish(),
}).superRefine((m, ctx) => {
  if (m.kind === 'video_embed' && (!m.embedProvider || !m.embedId)) ctx.addIssue({ code: 'custom', path: ['embedId'], message: 'Video embeds need a provider and an id' });
  if (m.kind === 'image' && !m.altText) ctx.addIssue({ code: 'custom', path: ['altText'], message: 'Images need alt text' });
});
