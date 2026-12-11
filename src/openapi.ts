/**
 * OpenAPI 3.1 contract for the Mithilangan API. The frontend and CMS are written against this document.
 * Keep in sync with PROJECT-OPERATIONS/API-CONTRACT.md.
 */
const ref = (n: string) => ({ $ref: `#/components/schemas/${n}` });
const ok = (schema: object, description = 'OK') => ({ description, content: { 'application/json': { schema } } });
const err = { description: 'Error', content: { 'application/json': { schema: ref('Error') } } };
const page = (item: object) => ({ type: 'object', properties: { data: { type: 'array', items: item }, meta: ref('PageMeta') } });
const one = (item: object) => ({ type: 'object', properties: { data: item } });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } };
const q = (name: string, description: string, schema: object = { type: 'string' }) => ({ name, in: 'query', required: false, description, schema });
const secured = [{ cookieAuth: [] }, { bearerAuth: [] }];
const body = (schema: object) => ({ required: true, content: { 'application/json': { schema } } });

const transition = (action: string, role: string, from: string, to: string) => ({
  post: {
    tags: ['Admin: workflow'], summary: `${action} (${role}+): ${from} → ${to}`, security: secured, parameters: [idParam],
    requestBody: { content: { 'application/json': { schema: { type: 'object', properties: { note: { type: 'string' }, verification: { type: 'string' } } } } } },
    responses: { 200: ok(one(ref('AdminEntry'))), 403: err, 409: err, 422: err },
  },
});

export const openapi = {
  openapi: '3.1.0',
  info: { title: 'Mithilangan API', version: '1.0.0', description: 'Public read API and authenticated editorial API for the Mithilangan cultural archive.' },
  servers: [{ url: '/' }],
  tags: [{ name: 'Public' }, { name: 'Auth' }, { name: 'Admin: entries' }, { name: 'Admin: workflow' }, { name: 'Admin: sources' }, { name: 'Admin: media' }, { name: 'Admin: users' }],
  paths: {
    '/api/v1/health': { get: { tags: ['Public'], summary: 'Health check including database', responses: { 200: ok({ type: 'object' }), 503: err } } },
    '/api/v1/public/taxonomy': { get: { tags: ['Public'], summary: 'Sections, kinds, locales and controlled vocabularies', responses: { 200: ok(one({ type: 'object' })) } } },
    '/api/v1/public/sections': { get: { tags: ['Public'], summary: 'The ten sections with published counts', responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/public/entries': {
      get: {
        tags: ['Public'], summary: 'List published entries',
        parameters: [q('section', 'Section key'), q('kind', 'Kind, comma separated'), q('q', 'Full-text query (Latin or Devanagari)'), q('region', 'Region tag'), q('tag', 'Tag'),
          q('featured', 'true to list featured only'), q('sort', 'order | chronological | recent | title'), q('page', 'Page (1-based)'), q('pageSize', 'Max 100')],
        responses: { 200: ok(page(ref('EntryCard'))), 422: err },
      },
    },
    '/api/v1/public/entries/{slug}': { get: { tags: ['Public'], summary: 'One published entry with media, sources, related', parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: ok(one(ref('PublicEntry'))), 404: err } } },
    '/api/v1/public/search': { get: { tags: ['Public'], summary: 'Search across all published entries', parameters: [q('q', 'Query'), q('section', 'Limit to section'), q('page', 'Page')], responses: { 200: ok(page(ref('EntryCard'))), 422: err } } },
    '/api/v1/public/timeline': { get: { tags: ['Public'], summary: 'Dated Origins entries in chronological order', responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/public/places': { get: { tags: ['Public'], summary: 'GeoJSON FeatureCollection of published entries with coordinates', responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/public/calendar': { get: { tags: ['Public'], summary: 'Festivals ordered by the Mithila lunar months', responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/auth/login': { post: { tags: ['Auth'], summary: 'Sign in; sets httpOnly session cookie', requestBody: body({ type: 'object', required: ['email', 'password'], properties: { email: { type: 'string' }, password: { type: 'string' } } }), responses: { 200: ok({ type: 'object' }), 401: err, 429: err } } },
    '/api/v1/auth/logout': { post: { tags: ['Auth'], summary: 'Clear session cookie', responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/auth/me': { get: { tags: ['Auth'], summary: 'Current user', security: secured, responses: { 200: ok({ type: 'object' }), 401: err } } },
    '/api/v1/admin/dashboard': { get: { tags: ['Admin: entries'], summary: 'Counts, completeness, recent activity', security: secured, responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/admin/entries': {
      get: { tags: ['Admin: entries'], summary: 'List working copies', security: secured, parameters: [q('section', ''), q('kind', ''), q('status', ''), q('verification', ''), q('q', ''), q('sort', 'updated | title | section'), q('page', ''), q('pageSize', '')], responses: { 200: ok(page({ type: 'object' })) } },
      post: { tags: ['Admin: entries'], summary: 'Create a draft entry', security: secured, requestBody: body(ref('EntryInput')), responses: { 201: ok(one(ref('AdminEntry'))), 422: err } },
    },
    '/api/v1/admin/entries/{id}': {
      get: { tags: ['Admin: entries'], summary: 'Working copy with publish blockers', security: secured, parameters: [idParam], responses: { 200: ok(one(ref('AdminEntry'))), 404: err } },
      patch: { tags: ['Admin: entries'], summary: 'Edit (creates a revision; returns entry to draft; live version stays until re-published)', security: secured, parameters: [idParam], requestBody: body(ref('EntryInput')), responses: { 200: ok(one(ref('AdminEntry'))), 409: err, 422: err } },
      delete: { tags: ['Admin: entries'], summary: 'Delete (publisher+; admin for published)', security: secured, parameters: [idParam], responses: { 204: { description: 'Deleted' }, 403: err } },
    },
    '/api/v1/admin/entries/{id}/preview': { get: { tags: ['Admin: entries'], summary: 'Working copy in public shape', security: secured, parameters: [idParam], responses: { 200: ok(one(ref('PublicEntry'))) } } },
    '/api/v1/admin/entries/{id}/revisions': { get: { tags: ['Admin: entries'], summary: 'Revision history', security: secured, parameters: [idParam], responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/admin/entries/{id}/revisions/{revisionId}/restore': { post: { tags: ['Admin: entries'], summary: 'Restore a revision as a new draft version', security: secured, parameters: [idParam, { name: 'revisionId', in: 'path', required: true, schema: { type: 'string' } }], responses: { 200: ok(one(ref('AdminEntry'))) } } },
    '/api/v1/admin/entries/{id}/submit': transition('submit', 'editor', 'draft', 'in_review'),
    '/api/v1/admin/entries/{id}/approve': transition('approve', 'reviewer', 'in_review', 'approved'),
    '/api/v1/admin/entries/{id}/reject': transition('reject', 'reviewer', 'in_review|approved', 'draft'),
    '/api/v1/admin/entries/{id}/publish': transition('publish', 'publisher', 'approved', 'published'),
    '/api/v1/admin/entries/{id}/unpublish': transition('unpublish', 'publisher', 'published', 'approved'),
    '/api/v1/admin/entries/{id}/archive': transition('archive', 'publisher', 'any', 'archived'),
    '/api/v1/admin/entries/{id}/restore': transition('restore', 'publisher', 'archived', 'draft'),
    '/api/v1/admin/sources': {
      get: { tags: ['Admin: sources'], summary: 'List sources', security: secured, parameters: [q('q', ''), q('type', ''), q('verification', '')], responses: { 200: ok(page(ref('Source'))) } },
      post: { tags: ['Admin: sources'], summary: 'Create source', security: secured, requestBody: body(ref('Source')), responses: { 201: ok(one(ref('Source'))), 422: err } },
    },
    '/api/v1/admin/sources/{id}': {
      get: { tags: ['Admin: sources'], summary: 'Source with citing entries', security: secured, parameters: [idParam], responses: { 200: ok(one(ref('Source'))) } },
      put: { tags: ['Admin: sources'], summary: 'Replace source', security: secured, parameters: [idParam], requestBody: body(ref('Source')), responses: { 200: ok(one(ref('Source'))) } },
      delete: { tags: ['Admin: sources'], summary: 'Delete unused source (publisher+)', security: secured, parameters: [idParam], responses: { 204: { description: 'Deleted' }, 409: err } },
    },
    '/api/v1/admin/media': { get: { tags: ['Admin: media'], summary: 'List media', security: secured, parameters: [q('kind', ''), q('permission', ''), q('q', '')], responses: { 200: ok(page(ref('Media'))) } } },
    '/api/v1/admin/media/upload': { post: { tags: ['Admin: media'], summary: 'Upload image/audio/PDF (multipart: file + meta JSON)', security: secured, requestBody: { required: true, content: { 'multipart/form-data': { schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' }, meta: { type: 'string', description: 'JSON MediaMeta' } } } } } }, responses: { 201: ok(one(ref('Media'))), 413: err, 415: err } } },
    '/api/v1/admin/media/external': { post: { tags: ['Admin: media'], summary: 'Register externally hosted image or approved embed', security: secured, requestBody: body(ref('Media')), responses: { 201: ok(one(ref('Media'))) } } },
    '/api/v1/admin/media/{id}': {
      put: { tags: ['Admin: media'], summary: 'Replace media metadata (credits, licence, permission)', security: secured, parameters: [idParam], requestBody: body(ref('Media')), responses: { 200: ok(one(ref('Media'))) } },
      delete: { tags: ['Admin: media'], summary: 'Delete unattached media (publisher+)', security: secured, parameters: [idParam], responses: { 204: { description: 'Deleted' }, 409: err } },
    },
    '/api/v1/admin/users': {
      get: { tags: ['Admin: users'], summary: 'List users (admin)', security: secured, responses: { 200: ok({ type: 'object' }) } },
      post: { tags: ['Admin: users'], summary: 'Create user (admin)', security: secured, requestBody: body({ type: 'object' }), responses: { 201: ok({ type: 'object' }) } },
    },
    '/api/v1/admin/users/{id}': { patch: { tags: ['Admin: users'], summary: 'Update role/active/password (admin)', security: secured, parameters: [idParam], requestBody: body({ type: 'object' }), responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/admin/audit': { get: { tags: ['Admin: users'], summary: 'Audit trail (reviewer+)', security: secured, parameters: [q('entityId', ''), q('action', '')], responses: { 200: ok({ type: 'object' }) } } },
    '/api/v1/admin/lookup/entries': { get: { tags: ['Admin: entries'], summary: 'Entry picker lookup', security: secured, parameters: [q('q', ''), q('ids', 'comma-separated ids')], responses: { 200: ok({ type: 'object' }) } } },
  },
  components: {
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'mth_session', description: 'Set by /auth/login. State-changing requests must also send X-Mithilangan-Client: cms.' },
      bearerAuth: { type: 'http', scheme: 'bearer' },
    },
    schemas: {
      Error: { type: 'object', properties: { error: { type: 'object', properties: { code: { type: 'string' }, message: { type: 'string' }, details: {} } } } },
      PageMeta: { type: 'object', properties: { page: { type: 'integer' }, pageSize: { type: 'integer' }, total: { type: 'integer' }, totalPages: { type: 'integer' } } },
      Translation: { type: 'object', properties: { title: { type: 'string' }, subtitle: { type: 'string' }, summary: { type: 'string' }, body: { type: 'string', description: 'Markdown' }, significance: { type: 'string' }, regionalVariation: { type: 'string' }, reviewed: { type: 'boolean' } } },
      Media: { type: 'object', properties: { id: { type: 'string' }, kind: { enum: ['image', 'audio', 'video_embed', 'document'] }, url: { type: 'string' }, title: { type: 'string' }, caption: { type: 'string' }, altText: { type: 'string' }, creator: { type: 'string' }, credit: { type: 'string' }, license: { type: 'string' }, licenseUrl: { type: 'string' }, permission: { enum: ['public_domain', 'open_license', 'permission_granted', 'embed_only', 'pending', 'restricted'] }, sourcePageUrl: { type: 'string' }, embedProvider: { type: 'string' }, embedId: { type: 'string' }, isIllustration: { type: 'boolean' } } },
      Source: { type: 'object', properties: { id: { type: 'string' }, title: { type: 'string' }, author: { type: 'string' }, institution: { type: 'string' }, url: { type: 'string' }, archivalRef: { type: 'string' }, sourceType: { type: 'string' }, year: { type: 'string' }, notes: { type: 'string' }, verification: { type: 'string' } } },
      EntryCard: { type: 'object', properties: { id: { type: 'string' }, slug: { type: 'string' }, section: { type: 'string' }, kind: { type: 'string' }, nature: { type: 'string' }, verification: { type: 'string' }, dateLabel: { type: 'string' }, startYear: { type: 'integer' }, regions: { type: 'array', items: { type: 'string' } }, attributes: { type: 'object' }, translations: { type: 'object', additionalProperties: ref('Translation') }, cover: ref('Media'), isIllustrative: { type: 'boolean' } } },
      PublicEntry: { allOf: [ref('EntryCard'), { type: 'object', properties: { media: { type: 'array', items: ref('Media') }, sources: { type: 'array', items: ref('Source') }, related: { type: 'array', items: ref('EntryCard') }, more: { type: 'array', items: ref('EntryCard') } } }] },
      EntryInput: { type: 'object', required: ['slug', 'section', 'kind', 'translations'], properties: { slug: { type: 'string' }, section: { type: 'string' }, kind: { type: 'string' }, nature: { type: 'string' }, verification: { type: 'string' }, originalLocale: { enum: ['mai', 'anp', 'hi', 'en'] }, regions: { type: 'array', items: { type: 'string' } }, period: { type: 'string' }, dateLabel: { type: 'string' }, startYear: { type: 'integer' }, endYear: { type: 'integer' }, latitude: { type: 'number' }, longitude: { type: 'number' }, tags: { type: 'array', items: { type: 'string' } }, attributes: { type: 'object' }, editorialNotes: { type: 'string' }, isIllustrative: { type: 'boolean' }, featured: { type: 'boolean' }, sortOrder: { type: 'integer' }, translations: { type: 'array', items: { allOf: [ref('Translation'), { type: 'object', properties: { locale: { type: 'string' } } }] } }, sources: { type: 'array', items: { type: 'object', properties: { sourceId: { type: 'string' }, locator: { type: 'string' }, claim: { type: 'string' } } } }, media: { type: 'array', items: { type: 'object', properties: { mediaId: { type: 'string' }, role: { type: 'string' } } } }, relations: { type: 'array', items: { type: 'object', properties: { toId: { type: 'string' }, relation: { type: 'string' } } } } } },
      AdminEntry: { type: 'object', description: 'EntryInput fields plus id, status, version, publishedVersion, hasUnpublishedChanges, translations[], sources[], media[], relations[], live, publishBlockers[]' },
    },
  },
} as const;
