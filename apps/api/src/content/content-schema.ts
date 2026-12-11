import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { z } from 'zod';
import { adminDraftSchema } from '../admin/admin.types';

function findRepoRoot(start: string): string {
  let directory = start;
  for (;;) {
    if (existsSync(join(directory, 'pnpm-workspace.yaml'))) {
      return directory;
    }
    const parent = dirname(directory);
    if (parent === directory) {
      throw new Error('Could not locate the repository root (pnpm-workspace.yaml).');
    }
    directory = parent;
  }
}

export const CONTENT_PATH = join(findRepoRoot(process.cwd()), 'content', 'm2', 'catalog.json');

export const contentRecordSchema = z.object({
  id: z.string().uuid(),
  kind: z.enum(['destination', 'category', 'place']),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    .max(100),
  destinationSlug: z.string().min(1).optional(),
  categorySlug: z.string().min(1).optional(),
  draft: adminDraftSchema,
});

export const contentFileSchema = z.object({
  version: z.literal(1),
  project: z.string().min(1),
  review: z.object({
    status: z.enum(['draft', 'approved']),
    reviewer: z.string().min(1).nullable(),
    approvedAt: z.string().min(1).nullable(),
    sourcesVerifiedAt: z.string().min(1).nullable(),
    notes: z.string().optional(),
  }),
  records: z.array(contentRecordSchema).min(1),
});

export type ContentRecord = z.infer<typeof contentRecordSchema>;
export type ContentFile = z.infer<typeof contentFileSchema>;
export type ContentKind = ContentRecord['kind'];

const kindOrder: Record<ContentKind, number> = {
  category: 0,
  destination: 1,
  place: 2,
};

export const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function sortRecords(records: ContentRecord[]): ContentRecord[] {
  return [...records].sort((left, right) => {
    const byKind = kindOrder[left.kind] - kindOrder[right.kind];
    if (byKind !== 0) {
      return byKind;
    }
    return left.slug.localeCompare(right.slug);
  });
}

export function assertContentFile(file: ContentFile): void {
  const slugs = new Set<string>();
  const ids = new Set<string>();

  for (const record of file.records) {
    const slugKey = `${record.kind}/${record.slug}`;
    if (slugs.has(slugKey)) {
      throw new Error(`Duplicate record ${slugKey}`);
    }
    if (ids.has(record.id)) {
      throw new Error(`Duplicate record id ${record.id}`);
    }
    slugs.add(slugKey);
    ids.add(record.id);

    if (record.kind === 'place') {
      if (!record.destinationSlug || !record.categorySlug) {
        throw new Error(`Place ${record.slug} needs destinationSlug and categorySlug`);
      }
      if (!record.draft.coordinates) {
        throw new Error(`Place ${record.slug} needs coordinates`);
      }
    } else if (record.destinationSlug || record.categorySlug) {
      throw new Error(`${record.kind} ${record.slug} must not have parent slugs`);
    }

    if (record.draft.sources.length === 0) {
      throw new Error(`Record ${record.slug} needs at least one source`);
    }
    for (const source of record.draft.sources) {
      if (!source.url.trim() || !source.title.trim()) {
        throw new Error(`Record ${record.slug} has an incomplete source`);
      }
    }
    if (!record.draft.translations.fa.name.trim() || !record.draft.translations.en.name.trim()) {
      throw new Error(`Record ${record.slug} needs both fa and en names`);
    }
  }

  const placeCount = file.records.filter((record) => record.kind === 'place').length;
  if (placeCount < 5) {
    throw new Error(`M2 content needs at least five places, found ${placeCount}`);
  }
}
