import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CONTENT_PATH,
  ISO_DATE,
  assertContentFile,
  contentFileSchema,
} from './content-schema';

function loadContent() {
  const file = contentFileSchema.parse(JSON.parse(readFileSync(CONTENT_PATH, 'utf8')));
  assertContentFile(file);
  return file;
}

describe('M2 content file', () => {
  it('contains five complete bilingual places with sources, coordinates and parents', () => {
    const file = loadContent();
    const places = file.records.filter((record) => record.kind === 'place');
    const destinations = new Set(
      file.records.filter((record) => record.kind === 'destination').map((record) => record.slug),
    );
    const categories = new Set(
      file.records.filter((record) => record.kind === 'category').map((record) => record.slug),
    );

    expect(places).toHaveLength(5);
    for (const place of places) {
      expect(place.destinationSlug && destinations.has(place.destinationSlug)).toBe(true);
      expect(place.categorySlug && categories.has(place.categorySlug)).toBe(true);
      expect(place.draft.coordinates).toBeDefined();
      expect(place.draft.sources.length).toBeGreaterThan(0);
      expect(place.draft.translations.fa.name.trim().length).toBeGreaterThan(0);
      expect(place.draft.translations.en.name.trim().length).toBeGreaterThan(0);
      expect(place.draft.translations.fa.description.trim().length).toBeGreaterThan(0);
      expect(place.draft.translations.en.description.trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps ids, kinds and slugs unique and records review provenance', () => {
    const file = loadContent();
    const keys = file.records.map((record) => `${record.kind}/${record.slug}`);
    const ids = file.records.map((record) => record.id);

    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(ids).size).toBe(ids.length);
    if (file.review.status === 'approved') {
      expect(file.review.reviewer).toBeTruthy();
      expect(file.review.approvedAt).toMatch(ISO_DATE);
      expect(file.review.sourcesVerifiedAt).toMatch(ISO_DATE);
    }
    for (const source of file.records.flatMap((record) => record.draft.sources)) {
      expect(source.url).toMatch(/^https?:\/\//);
      expect(source.title.trim().length).toBeGreaterThan(0);
      expect(
        ISO_DATE.test(source.checkedAt) || source.checkedAt === 'owner-review-pending',
      ).toBe(true);
    }
  });

  it('does not reuse fixture identifiers', () => {
    const file = loadContent();
    const seedPrefix = '00000000-0000-4000-8000-';
    for (const record of file.records) {
      expect(record.id.startsWith(seedPrefix)).toBe(false);
      expect(record.slug).not.toBe('isfahan');
    }
  });
});
