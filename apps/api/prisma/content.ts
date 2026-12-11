import { CatalogKind, type Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { AdminCatalogService } from '../src/admin/admin.service';
import { adminDraftSchema, toStoredContent } from '../src/admin/admin.types';
import { catalogContentSchema } from '../src/catalog/catalog.types';
import { PrismaService } from '../src/platform/prisma/prisma.service';
import {
  CONTENT_PATH,
  ISO_DATE,
  assertContentFile,
  contentFileSchema,
  sortRecords,
  type ContentFile,
  type ContentRecord,
} from '../src/content/content-schema';

type MediaLink = {
  mediaId: string;
  position: number;
  altFa: string;
  altEn: string;
};

function readContent(): ContentFile {
  const raw = readFileSync(CONTENT_PATH, 'utf8');
  const parsed = contentFileSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    throw new Error(`Invalid ${CONTENT_PATH}:\n${JSON.stringify(parsed.error.format(), null, 2)}`);
  }
  assertContentFile(parsed.data);
  return parsed.data;
}

function writeContent(content: ContentFile): void {
  writeFileSync(CONTENT_PATH, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
}

function arg(name: string): string | undefined {
  const args = process.argv.slice(3);
  const inline = args.find((value) => value.startsWith(`--${name}=`));
  if (inline) {
    return inline.slice(name.length + 3);
  }
  const index = args.indexOf(`--${name}`);
  return index >= 0 ? args[index + 1] : undefined;
}

function hasFlag(name: string): boolean {
  return process.argv.slice(3).includes(`--${name}`);
}

function stable(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map((item) => stable(item)).join(',')}]`;
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${stable(item)}`);
    return `{${entries.join(',')}}`;
  }
  return JSON.stringify(value);
}

function existingMedia(row: {
  draftVersion: { media: Array<{ mediaId: string; position: number; altFa: string; altEn: string }> } | null;
}): MediaLink[] {
  return (
    row.draftVersion?.media
      .map((link) => ({
        mediaId: link.mediaId,
        position: link.position,
        altFa: link.altFa,
        altEn: link.altEn,
      }))
      .sort((left, right) => left.position - right.position) ?? []
  );
}

async function findParent(
  prisma: PrismaService,
  kind: CatalogKind,
  slug: string,
): Promise<{ id: string } | null> {
  return prisma.catalog.findUnique({
    where: { kind_slug: { kind, slug } },
    select: { id: true },
  });
}

async function assertMediaExist(prisma: PrismaService, media: MediaLink[]): Promise<void> {
  if (media.length === 0) {
    return;
  }
  const ids = media.map((link) => link.mediaId);
  const count = await prisma.media.count({ where: { id: { in: ids } } });
  if (count !== new Set(ids).size) {
    throw new Error('Content references media that does not exist in the database.');
  }
}

async function importRecord(
  prisma: PrismaService,
  record: ContentRecord,
  dryRun: boolean,
  planned: Set<string>,
): Promise<'created' | 'updated' | 'skipped' | 'would-change'> {
  const kind = record.kind as CatalogKind;
  const draft = adminDraftSchema.parse(record.draft);
  const stored = toStoredContent(draft) as Prisma.InputJsonValue;

  let destinationId: string | null = null;
  let categoryId: string | null = null;
  if (record.kind === 'place') {
    const destination = await findParent(prisma, CatalogKind.destination, record.destinationSlug!);
    const category = await findParent(prisma, CatalogKind.category, record.categorySlug!);
    const destinationPlanned = planned.has(`destination/${record.destinationSlug}`);
    const categoryPlanned = planned.has(`category/${record.categorySlug}`);
    if ((!destination && !destinationPlanned) || (!category && !categoryPlanned)) {
      throw new Error(
        `Place ${record.slug} references a missing destination or category; import parents first.`,
      );
    }
    destinationId = destination?.id ?? '00000000-0000-0000-0000-000000000000';
    categoryId = category?.id ?? '00000000-0000-0000-0000-000000000000';
  }

  const existing = await prisma.catalog.findUnique({
    where: { id: record.id },
    include: { draftVersion: { include: { media: true } } },
  });
  const slugOwner = await prisma.catalog.findUnique({
    where: { kind_slug: { kind, slug: record.slug } },
    select: { id: true },
  });
  if (slugOwner && slugOwner.id !== record.id) {
    throw new Error(
      `Slug ${record.kind}/${record.slug} already belongs to catalog ${slugOwner.id}; refusing to overwrite it.`,
    );
  }
  if (existing && (existing.kind !== kind || existing.slug !== record.slug)) {
    throw new Error(
      `Record id ${record.id} already exists as ${existing.kind}/${existing.slug}; identity changes are not automatic.`,
    );
  }

  const nextMedia = draft.media.length > 0 ? draft.media : existing ? existingMedia(existing) : [];
  await assertMediaExist(prisma, nextMedia);

  const currentMedia = existing ? existingMedia(existing) : [];
  const existingDraft = existing?.draftVersion ?? null;
  const sameContent = existingDraft !== null && stable(existingDraft.content) === stable(stored);
  const sameMedia = stable(currentMedia) === stable(nextMedia);
  const sameParents =
    existing !== null &&
    existing.destinationId === destinationId &&
    existing.categoryId === categoryId;

  if (existing && sameContent && sameMedia && sameParents) {
    return 'skipped';
  }
  if (dryRun) {
    return 'would-change';
  }

  await prisma.$transaction(async (tx) => {
    if (!existing) {
      await tx.catalog.create({
        data: {
          id: record.id,
          kind,
          slug: record.slug,
          destinationId,
          categoryId,
          revision: 1,
        },
      });
      const versionId = randomUUID();
      await tx.catalogVersion.create({
        data: { id: versionId, catalogId: record.id, content: stored },
      });
      if (nextMedia.length > 0) {
        await tx.versionMedia.createMany({
          data: nextMedia.map((link) => ({ versionId, ...link })),
        });
      }
      await tx.catalog.update({
        where: { id: record.id },
        data: { draftVersionId: versionId },
      });
      return;
    }

    let draftVersionId = existing.draftVersionId;
    if (!sameContent || !sameMedia) {
      draftVersionId = randomUUID();
      await tx.catalogVersion.create({
        data: { id: draftVersionId, catalogId: record.id, content: stored },
      });
      if (nextMedia.length > 0) {
        await tx.versionMedia.createMany({
          data: nextMedia.map((link) => ({ versionId: draftVersionId!, ...link })),
        });
      }
    }
    await tx.catalog.update({
      where: { id: record.id },
      data: {
        slug: record.slug,
        destinationId,
        categoryId,
        draftVersionId,
        revision: { increment: 1 },
      },
    });
  });

  return existing ? 'updated' : 'created';
}

async function runImport(prisma: PrismaService, dryRun: boolean): Promise<void> {
  const content = readContent();
  const planned = new Set(content.records.map((record) => `${record.kind}/${record.slug}`));
  const results = { created: 0, updated: 0, skipped: 0, changed: 0 };
  for (const record of sortRecords(content.records)) {
    const result = await importRecord(prisma, record, dryRun, planned);
    const label = `${record.kind}/${record.slug}`.padEnd(28, ' ');
    const suffix = result === 'would-change' ? 'would change' : result;
    console.log(`${label} ${suffix}`);
    if (result === 'created') results.created += 1;
    if (result === 'updated') results.updated += 1;
    if (result === 'skipped') results.skipped += 1;
    if (result === 'would-change') results.changed += 1;
  }
  console.log(
    `\nImport ${dryRun ? 'dry-run' : 'complete'}: ${results.created} created, ${results.updated} updated, ${results.skipped} unchanged, ${results.changed} would change.`,
  );
  console.log('Published versions were not modified. Review the drafts in the admin UI.');
}

async function runStatus(prisma: PrismaService): Promise<void> {
  const content = readContent();
  console.log(`Content file: ${CONTENT_PATH}`);
  console.log(
    `Review: ${content.review.status}` +
      (content.review.reviewer ? ` by ${content.review.reviewer}` : '') +
      (content.review.approvedAt ? ` on ${content.review.approvedAt}` : ''),
  );
  console.log('');

  let missingMedia = 0;
  let unverifiedSources = 0;
  for (const record of sortRecords(content.records)) {
    const row = await prisma.catalog.findUnique({
      where: { id: record.id },
      include: {
        draftVersion: { include: { media: true } },
        publishedVersion: { select: { id: true } },
      },
    });
    const draft = row?.draftVersion;
    const parsed = draft ? catalogContentSchema.safeParse(draft.content) : null;
    const sources = parsed?.success ? (parsed.data.sources ?? []) : [];
    const sourcesVerified =
      sources.length > 0 && sources.every((source) => ISO_DATE.test(source.checkedAt));
    const needsMedia = record.kind !== 'category';
    const mediaCount = draft?.media.length ?? 0;
    if (needsMedia && mediaCount === 0) {
      missingMedia += 1;
    }
    if (!sourcesVerified) {
      unverifiedSources += 1;
    }
    const state = !row
      ? 'not imported'
      : row.publishedVersion
        ? 'published'
        : 'draft only';
    console.log(
      `${`${record.kind}/${record.slug}`.padEnd(30, ' ')} ${state.padEnd(12, ' ')} media=${mediaCount} sources=${sources.length} sourcesVerified=${sourcesVerified ? 'yes' : 'no'}`,
    );
  }

  console.log('');
  if (content.review.status !== 'approved') {
    console.log('Approval: pending. Run "pnpm content:approve -- --reviewer <name>" after review.');
  }
  if (missingMedia > 0) {
    console.log(
      `Media: ${missingMedia} destination/place record(s) still need licensed media uploaded and attached in the admin UI.`,
    );
  }
  if (unverifiedSources > 0) {
    console.log(
      `Sources: ${unverifiedSources} record(s) still have "owner-review-pending" dates; approval sets the checked date.`,
    );
  }
}

function todayLocal(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

async function runApprove(): Promise<void> {
  const reviewer = arg('reviewer')?.trim();
  if (!reviewer) {
    throw new Error('Usage: pnpm content:approve -- --reviewer "<name>" [--note "<note>"]');
  }
  const note = arg('note')?.trim();
  const content = readContent();
  const today = todayLocal();

  for (const record of content.records) {
    for (const source of record.draft.sources) {
      source.checkedAt = today;
    }
  }
  content.review = {
    status: 'approved',
    reviewer,
    approvedAt: today,
    sourcesVerifiedAt: today,
    notes: note ?? `Approved by ${reviewer} on ${today}.`,
  };
  writeContent(content);
  console.log(`Approval recorded for ${reviewer} on ${today}.`);
  console.log('Every source checkedAt was set to today; only do this after opening the sources.');

  const prisma = new PrismaService();
  await prisma.$connect();
  try {
    console.log('Syncing approved drafts...');
    await runImport(prisma, false);
  } finally {
    await prisma.$disconnect();
  }
  console.log('Next: pnpm content:publish');
}

async function runPublish(prisma: PrismaService, dryRun: boolean): Promise<void> {
  const content = readContent();
  if (content.review.status !== 'approved' || !content.review.reviewer) {
    throw new Error(
      'Content is not approved. Review the records, then run "pnpm content:approve -- --reviewer <name>".',
    );
  }

  const service = new AdminCatalogService(prisma);
  let published = 0;
  let already = 0;

  for (const record of sortRecords(content.records)) {
    const row = await prisma.catalog.findUnique({
      where: { id: record.id },
      include: {
        draftVersion: { include: { media: true } },
        publishedVersion: { select: { id: true } },
      },
    });
    if (!row || !row.draftVersion) {
      throw new Error(`${record.kind}/${record.slug} has no draft; run "pnpm content:import" first.`);
    }
    const parsed = catalogContentSchema.safeParse(row.draftVersion.content);
    if (!parsed.success) {
      throw new Error(`${record.kind}/${record.slug} has an invalid stored draft.`);
    }
    const sources = parsed.data.sources ?? [];
    if (sources.length === 0) {
      throw new Error(`${record.kind}/${record.slug} has no sources.`);
    }
    const unverified = sources.filter((source) => !ISO_DATE.test(source.checkedAt));
    if (unverified.length > 0) {
      throw new Error(
        `${record.kind}/${record.slug} still has sources with checkedAt="${unverified[0]!.checkedAt}". Run "pnpm content:approve" after review.`,
      );
    }
    if (record.kind !== 'category' && row.draftVersion.media.length === 0) {
      throw new Error(
        `${record.kind}/${record.slug} needs licensed media. Upload it in the admin UI and attach it to the draft.`,
      );
    }
    if (row.publishedVersionId === row.draftVersionId) {
      console.log(`${`${record.kind}/${record.slug}`.padEnd(30, ' ')} already published`);
      already += 1;
      continue;
    }
    if (dryRun) {
      console.log(`${`${record.kind}/${record.slug}`.padEnd(30, ' ')} would publish`);
      continue;
    }
    await service.publish(row.id, row.revision);
    console.log(`${`${record.kind}/${record.slug}`.padEnd(30, ' ')} published`);
    published += 1;
  }

  console.log(
    `\nPublish ${dryRun ? 'dry-run' : 'complete'}: ${published} published, ${already} already published.`,
  );
}

async function main(): Promise<void> {
  const command = process.argv[2] ?? 'status';

  if (command === 'approve') {
    await runApprove();
    return;
  }

  if (!['status', 'import', 'publish'].includes(command)) {
    console.error('Usage: tsx prisma/content.ts <status|import|approve|publish> [--dry-run]');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaService();
  await prisma.$connect();
  try {
    if (command === 'status') {
      await runStatus(prisma);
    } else if (command === 'import') {
      await runImport(prisma, hasFlag('dry-run'));
    } else {
      await runPublish(prisma, hasFlag('dry-run'));
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
