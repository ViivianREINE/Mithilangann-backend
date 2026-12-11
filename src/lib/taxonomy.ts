/**
 * The ten public sections of Mithilangan and the content kinds allowed in each.
 * This is the single source of truth; the frontend and CMS read it from GET /api/v1/public/taxonomy.
 */
export const SECTIONS = [
  { key: 'arrival', order: 1, route: '/', title: { en: 'The Arrival', hi: 'आगमन', mai: 'आगमन' }, kinds: ['welcome'] },
  { key: 'origins', order: 2, route: '/origins', title: { en: 'Origins', hi: 'उद्गम', mai: 'उद्गम' }, kinds: ['era', 'event', 'figure', 'source_text'] },
  { key: 'land', order: 3, route: '/land', title: { en: 'The Land', hi: 'धरती', mai: 'धरती' }, kinds: ['region', 'place', 'river'] },
  { key: 'language', order: 4, route: '/language', title: { en: 'Language', hi: 'भाषा', mai: 'भाषा' }, kinds: ['language', 'script', 'phrase', 'proverb', 'literature'] },
  { key: 'rituals', order: 5, route: '/rituals', title: { en: 'Life & Rituals', hi: 'जीवन और संस्कार', mai: 'जीवन आ संस्कार' }, kinds: ['ritual'] },
  { key: 'festivals', order: 6, route: '/festivals', title: { en: 'Festivals', hi: 'पर्व-त्योहार', mai: 'पाबनि-तिहार' }, kinds: ['festival'] },
  { key: 'art', order: 7, route: '/art', title: { en: 'Art & Architecture', hi: 'कला और स्थापत्य', mai: 'कला आ स्थापत्य' }, kinds: ['art_form', 'motif', 'artist', 'architecture', 'craft'] },
  { key: 'music', order: 8, route: '/music', title: { en: 'Music & Oral Traditions', hi: 'संगीत और मौखिक परंपरा', mai: 'संगीत आ मौखिक परम्परा' }, kinds: ['song_genre', 'musician', 'recording', 'oral_history'] },
  { key: 'everyday', order: 9, route: '/everyday', title: { en: 'Everyday Mithila', hi: 'रोज़मर्रा का मिथिला', mai: 'नित्यक मिथिला' }, kinds: ['food', 'attire', 'household', 'agriculture', 'object'] },
  { key: 'today', order: 10, route: '/today', title: { en: 'Mithila Today', hi: 'आज का मिथिला', mai: 'आजुक मिथिला' }, kinds: ['creator', 'institution', 'initiative'] },
] as const;

export type SectionKey = (typeof SECTIONS)[number]['key'];
export const SECTION_KEYS = SECTIONS.map((s) => s.key) as [SectionKey, ...SectionKey[]];
export const ALL_KINDS = Array.from(new Set(SECTIONS.flatMap((s) => s.kinds as readonly string[])));

export const LOCALES = ['mai', 'anp', 'hi', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const STATUSES = ['draft', 'in_review', 'approved', 'published', 'archived'] as const;
export type Status = (typeof STATUSES)[number];

export const VERIFICATION = ['unverified', 'source_cited', 'community_reviewed', 'expert_verified'] as const;
export const NATURES = ['historical', 'archaeological', 'ethnographic', 'religious_belief', 'oral_tradition', 'folklore', 'linguistic', 'contemporary'] as const;
export const ROLES = ['editor', 'reviewer', 'publisher', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/** Lifecycle stages used to order rituals from birth to death. */
export const LIFE_STAGES = ['pregnancy', 'birth', 'infancy', 'childhood', 'youth', 'marriage', 'married_life', 'death', 'remembrance'] as const;

export function kindAllowed(section: string, kind: string): boolean {
  const s = SECTIONS.find((x) => x.key === section);
  return !!s && (s.kinds as readonly string[]).includes(kind);
}
