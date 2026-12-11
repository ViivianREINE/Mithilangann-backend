import { sql } from 'drizzle-orm';
import {
  pgTable, pgEnum, uuid, text, integer, boolean, timestamp, jsonb, doublePrecision, primaryKey, index, uniqueIndex,
  customType,
} from 'drizzle-orm/pg-core';

const tsvector = customType<{ data: string }>({ dataType: () => 'tsvector' });

export const roleEnum = pgEnum('role', ['editor', 'reviewer', 'publisher', 'admin']);
export const statusEnum = pgEnum('entry_status', ['draft', 'in_review', 'approved', 'published', 'archived']);
export const verificationEnum = pgEnum('verification_status', ['unverified', 'source_cited', 'community_reviewed', 'expert_verified']);
export const natureEnum = pgEnum('content_nature', ['historical', 'archaeological', 'ethnographic', 'religious_belief', 'oral_tradition', 'folklore', 'linguistic', 'contemporary']);
export const localeEnum = pgEnum('locale', ['mai', 'anp', 'hi', 'en']);
export const mediaKindEnum = pgEnum('media_kind', ['image', 'audio', 'video_embed', 'document']);
export const permissionEnum = pgEnum('permission_status', ['public_domain', 'open_license', 'permission_granted', 'embed_only', 'pending', 'restricted']);
export const sourceTypeEnum = pgEnum('source_type', ['book', 'journal', 'archive', 'museum', 'government', 'encyclopedia', 'news', 'video', 'interview', 'website', 'manuscript']);

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').notNull().default('editor'),
  active: boolean('active').notNull().default(true),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('users_email_idx').on(sql`lower(${t.email})`)]);

/** Working (editorial) copy of every cultural record. Never read by public endpoints. */
export const entries = pgTable('entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull(),
  section: text('section').notNull(),
  kind: text('kind').notNull(),
  status: statusEnum('status').notNull().default('draft'),
  verification: verificationEnum('verification').notNull().default('unverified'),
  nature: natureEnum('nature').notNull().default('ethnographic'),
  originalLocale: localeEnum('original_locale').notNull().default('en'),
  regions: text('regions').array().notNull().default(sql`'{}'::text[]`),
  period: text('period'),
  dateLabel: text('date_label'),
  startYear: integer('start_year'),
  endYear: integer('end_year'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
  attributes: jsonb('attributes').$type<Record<string, unknown>>().notNull().default({}),
  editorialNotes: text('editorial_notes'),
  isIllustrative: boolean('is_illustrative').notNull().default(false),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  version: integer('version').notNull().default(1),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
  submittedBy: uuid('submitted_by').references(() => users.id, { onDelete: 'set null' }),
  reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  reviewNote: text('review_note'),
  publishedBy: uuid('published_by').references(() => users.id, { onDelete: 'set null' }),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  publishedVersion: integer('published_version'),
  hasUnpublishedChanges: boolean('has_unpublished_changes').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex('entries_slug_idx').on(t.slug),
  index('entries_section_idx').on(t.section, t.kind),
  index('entries_status_idx').on(t.status),
]);

export const entryTranslations = pgTable('entry_translations', {
  entryId: uuid('entry_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  locale: localeEnum('locale').notNull(),
  title: text('title').notNull(),
  subtitle: text('subtitle'),
  summary: text('summary'),
  body: text('body'),
  significance: text('significance'),
  regionalVariation: text('regional_variation'),
  reviewed: boolean('reviewed').notNull().default(false),
  translatorNote: text('translator_note'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.entryId, t.locale] })]);

export const sources = pgTable('sources', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  author: text('author'),
  institution: text('institution'),
  url: text('url'),
  archivalRef: text('archival_ref'),
  sourceType: sourceTypeEnum('source_type').notNull().default('website'),
  year: text('year'),
  notes: text('notes'),
  verification: verificationEnum('verification').notNull().default('unverified'),
  reviewedBy: uuid('reviewed_by').references(() => users.id, { onDelete: 'set null' }),
  lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('sources_url_idx').on(t.url)]);

export const entrySources = pgTable('entry_sources', {
  entryId: uuid('entry_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  sourceId: uuid('source_id').notNull().references(() => sources.id, { onDelete: 'cascade' }),
  locator: text('locator'),
  claim: text('claim'),
  sort: integer('sort').notNull().default(0),
}, (t) => [primaryKey({ columns: [t.entryId, t.sourceId] })]);

export const media = pgTable('media', {
  id: uuid('id').primaryKey().defaultRandom(),
  kind: mediaKindEnum('kind').notNull(),
  url: text('url').notNull(),
  storageKey: text('storage_key'),
  mimeType: text('mime_type'),
  bytes: integer('bytes'),
  width: integer('width'),
  height: integer('height'),
  durationSec: integer('duration_sec'),
  title: text('title').notNull(),
  caption: text('caption'),
  altText: text('alt_text'),
  creator: text('creator'),
  credit: text('credit'),
  license: text('license'),
  licenseUrl: text('license_url'),
  permission: permissionEnum('permission').notNull().default('pending'),
  sourcePageUrl: text('source_page_url'),
  embedProvider: text('embed_provider'),
  embedId: text('embed_id'),
  category: text('category'),
  isIllustration: boolean('is_illustration').notNull().default(false),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('media_kind_idx').on(t.kind)]);

export const entryMedia = pgTable('entry_media', {
  entryId: uuid('entry_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  mediaId: uuid('media_id').notNull().references(() => media.id, { onDelete: 'cascade' }),
  role: text('role').notNull().default('gallery'),
  sort: integer('sort').notNull().default(0),
}, (t) => [primaryKey({ columns: [t.entryId, t.mediaId] })]);

export const entryRelations = pgTable('entry_relations', {
  fromId: uuid('from_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  toId: uuid('to_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  relation: text('relation').notNull().default('related'),
}, (t) => [primaryKey({ columns: [t.fromId, t.toId] })]);

export const revisions = pgTable('revisions', {
  id: uuid('id').primaryKey().defaultRandom(),
  entryId: uuid('entry_id').notNull().references(() => entries.id, { onDelete: 'cascade' }),
  version: integer('version').notNull(),
  status: statusEnum('status').notNull(),
  snapshot: jsonb('snapshot').$type<Record<string, unknown>>().notNull(),
  note: text('note'),
  createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('revisions_entry_idx').on(t.entryId, t.version)]);

/**
 * Public read model. A row exists only while an entry is published.
 * Publishing copies an immutable snapshot here; unpublishing/archiving deletes the row.
 * Public endpoints read ONLY from this table, so drafts can never leak.
 */
export const publishedEntries = pgTable('published_entries', {
  entryId: uuid('entry_id').primaryKey().references(() => entries.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull(),
  section: text('section').notNull(),
  kind: text('kind').notNull(),
  version: integer('version').notNull(),
  regions: text('regions').array().notNull().default(sql`'{}'::text[]`),
  tags: text('tags').array().notNull().default(sql`'{}'::text[]`),
  startYear: integer('start_year'),
  latitude: doublePrecision('latitude'),
  longitude: doublePrecision('longitude'),
  featured: boolean('featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  data: jsonb('data').$type<Record<string, unknown>>().notNull(),
  searchText: text('search_text').notNull().default(''),
  search: tsvector('search'),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex('published_slug_idx').on(t.slug),
  index('published_section_idx').on(t.section, t.kind),
  index('published_search_idx').using('gin', t.search),
]);

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').primaryKey().defaultRandom(),
  actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id'),
  meta: jsonb('meta').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('audit_entity_idx').on(t.entityType, t.entityId), index('audit_created_idx').on(t.createdAt)]);
