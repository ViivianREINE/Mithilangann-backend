export type Nature = 'historical' | 'archaeological' | 'ethnographic' | 'religious_belief' | 'oral_tradition' | 'folklore' | 'linguistic' | 'contemporary';

/** Compact authoring format for the starter archive. Converted to EntryInput by the seeder. */
export interface SeedEntry {
  slug: string;
  section: string;
  kind: string;
  nature: Nature;
  en: { title: string; subtitle?: string; summary: string; body: string; significance?: string; regionalVariation?: string };
  hi?: { title: string; summary?: string };
  mai?: { title: string };
  dateLabel?: string;
  startYear?: number;
  endYear?: number;
  period?: string;
  lat?: number;
  lng?: number;
  regions?: string[];
  tags?: string[];
  attributes?: Record<string, unknown>;
  sources: string[];
  media?: [string, 'cover' | 'gallery' | 'audio' | 'video'][];
  related?: string[];
  featured?: boolean;
  sortOrder?: number;
  /** Final workflow state in development. Defaults to published. */
  state?: 'draft' | 'in_review' | 'published';
  editorialNotes?: string;
  verification?: 'unverified' | 'source_cited';
}
