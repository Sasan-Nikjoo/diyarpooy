import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONTENT_PATH,
  ISO_DATE,
  assertContentFile,
  contentFileSchema,
} from './content-schema';

const CANDIDATES_PATH = join(dirname(CONTENT_PATH), 'media', 'candidates.json');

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

describe('M2 media candidates', () => {
  it('covers every destination and place with a licensed, downloadable image', () => {
    const file = loadContent();
    const candidates = JSON.parse(readFileSync(CANDIDATES_PATH, 'utf8')) as {
      records: Array<{
        record: string;
        recommended: {
          sourcePage: string;
          downloadUrl: string;
          creator: string;
          license: string;
          licenseUrl: string;
          attribution: string;
          altFa: string;
          altEn: string;
          thumb: { bytes: number; width: number; height: number };
        };
      }>;
    };
    const expected = file.records
      .filter((record) => record.kind !== 'category')
      .map((record) => `${record.kind}/${record.slug}`)
      .sort();
    const actual = candidates.records.map((item) => item.record).sort();

    expect(actual).toEqual(expected);
    for (const item of candidates.records) {
      const media = item.recommended;
      expect(media.sourcePage).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(media.downloadUrl).toMatch(/^https:\/\/thumb\.wikimedia\.org\//);
      expect(media.creator.trim().length).toBeGreaterThan(0);
      expect(media.license).toMatch(/^CC (BY|BY-SA) /);
      expect(media.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(media.attribution).toContain(media.licenseUrl);
      expect(media.altFa.trim().length).toBeGreaterThan(0);
      expect(media.altEn.trim().length).toBeGreaterThan(0);
      expect(media.thumb.bytes).toBeLessThan(5 * 1024 * 1024);
      expect(media.thumb.width * media.thumb.height).toBeLessThan(20_000_000);
    }
  });
});
