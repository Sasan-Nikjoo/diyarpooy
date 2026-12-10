import { CatalogKind, Prisma, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DESTINATION_ID = '00000000-0000-4000-8000-000000000001';
const CATEGORY_ID = '00000000-0000-4000-8000-000000000002';

type SeedRecord = {
  id: string;
  versionId: string;
  kind: CatalogKind;
  slug: string;
  destinationId?: string;
  categoryId?: string;
  content: unknown;
};

const source = {
  url: 'https://example.com/diyarpooy-fixture/isfahan',
  title: 'Diyarpooy M1 fixture source',
  checkedAt: '2026-12-10',
  license: 'Demo fixture only — not production content',
  attribution: 'Diyarpooy project fixture',
};

function content(
  faName: string,
  enName: string,
  faDescription: string,
  enDescription: string,
  coordinates?: { lat: number; lng: number },
) {
  return {
    fixture: true,
    translations: {
      fa: { name: faName, description: faDescription },
      en: { name: enName, description: enDescription },
    },
    ...(coordinates ? { coordinates } : {}),
    sources: [source],
  };
}

const records: SeedRecord[] = [
  {
    id: DESTINATION_ID,
    versionId: '10000000-0000-4000-8000-000000000001',
    kind: CatalogKind.destination,
    slug: 'isfahan',
    content: content(
      'اصفهان',
      'Isfahan',
      'دادهٔ نمایشی برای اسلایس M1. این توضیح برای انتشار عمومی بازبینی نشده است.',
      'Demo fixture data for the M1 vertical slice. This description is not reviewed for publication.',
      { lat: 32.6546, lng: 51.668 },
    ),
  },
  {
    id: CATEGORY_ID,
    versionId: '10000000-0000-4000-8000-000000000002',
    kind: CatalogKind.category,
    slug: 'history',
    content: content(
      'تاریخ و فرهنگ',
      'History & Culture',
      'دستهٔ نمایشی برای اسلایس M1.',
      'Demo category for the M1 vertical slice.',
    ),
  },
  {
    id: '00000000-0000-4000-8000-000000000011',
    versionId: '10000000-0000-4000-8000-000000000011',
    kind: CatalogKind.place,
    slug: 'naqsh-e-jahan',
    destinationId: DESTINATION_ID,
    categoryId: CATEGORY_ID,
    content: content(
      'میدان نقش جهان',
      'Naqsh-e Jahan Square',
      'مکان نمایشی برای آزمون صفحهٔ جزئیات و نقشه. مختصات تقریبی است.',
      'Fixture place for testing the detail page and map. Coordinates are approximate.',
      { lat: 32.6575, lng: 51.6776 },
    ),
  },
  {
    id: '00000000-0000-4000-8000-000000000012',
    versionId: '10000000-0000-4000-8000-000000000012',
    kind: CatalogKind.place,
    slug: 'ali-qapu',
    destinationId: DESTINATION_ID,
    categoryId: CATEGORY_ID,
    content: content(
      'عالی‌قاپو',
      'Ali Qapu Palace',
      'مکان نمایشی برای آزمون فهرست و جست‌وجو. مختصات تقریبی است.',
      'Fixture place for list and search testing. Coordinates are approximate.',
      { lat: 32.6572, lng: 51.6765 },
    ),
  },
  {
    id: '00000000-0000-4000-8000-000000000013',
    versionId: '10000000-0000-4000-8000-000000000013',
    kind: CatalogKind.place,
    slug: 'chehel-sotoun',
    destinationId: DESTINATION_ID,
    categoryId: CATEGORY_ID,
    content: content(
      'چهل‌ستون',
      'Chehel Sotoun',
      'مکان نمایشی برای آزمون فهرست و جست‌وجوی فارسی.',
      'Fixture place for Persian search and listing tests.',
      { lat: 32.6572, lng: 51.6717 },
    ),
  },
  {
    id: '00000000-0000-4000-8000-000000000014',
    versionId: '10000000-0000-4000-8000-000000000014',
    kind: CatalogKind.place,
    slug: 'si-o-se-pol',
    destinationId: DESTINATION_ID,
    categoryId: CATEGORY_ID,
    content: content(
      'سی‌وسه‌پل',
      'Si-o-se-pol Bridge',
      'مکان نمایشی برای آزمون چیدمان کارت‌ها.',
      'Fixture place for card layout testing.',
      { lat: 32.6447, lng: 51.6675 },
    ),
  },
  {
    id: '00000000-0000-4000-8000-000000000015',
    versionId: '10000000-0000-4000-8000-000000000015',
    kind: CatalogKind.place,
    slug: 'vank-cathedral',
    destinationId: DESTINATION_ID,
    categoryId: CATEGORY_ID,
    content: content(
      'کلیسای وانک',
      'Vank Cathedral',
      'مکان نمایشی برای آزمون مسیر جزئیات و زبان انگلیسی.',
      'Fixture place for detail-route and English-locale tests.',
      { lat: 32.6347, lng: 51.6556 },
    ),
  },
];

const DRAFT_PLACE_ID = '00000000-0000-4000-8000-000000000099';
const DRAFT_VERSION_ID = '10000000-0000-4000-8000-000000000099';

async function createPublished(record: SeedRecord): Promise<void> {
  await prisma.catalog.create({
    data: {
      id: record.id,
      kind: record.kind,
      slug: record.slug,
      destinationId: record.destinationId,
      categoryId: record.categoryId,
      revision: 1,
    },
  });
  await prisma.catalogVersion.create({
    data: {
      id: record.versionId,
      catalogId: record.id,
      content: record.content as Prisma.InputJsonValue,
    },
  });
  await prisma.catalog.update({
    where: { id: record.id },
    data: { publishedVersionId: record.versionId },
  });
}

async function main(): Promise<void> {
  await prisma.catalog.updateMany({
    data: { draftVersionId: null, publishedVersionId: null },
  });
  await prisma.catalogVersion.deleteMany();
  await prisma.catalog.deleteMany({ where: { kind: CatalogKind.place } });
  await prisma.catalog.deleteMany({
    where: { kind: { in: [CatalogKind.category, CatalogKind.destination] } },
  });

  for (const record of records) {
    await createPublished(record);
  }

  await prisma.catalog.create({
    data: {
      id: DRAFT_PLACE_ID,
      kind: CatalogKind.place,
      slug: 'draft-place',
      destinationId: DESTINATION_ID,
      categoryId: CATEGORY_ID,
      revision: 1,
    },
  });
  await prisma.catalogVersion.create({
    data: {
      id: DRAFT_VERSION_ID,
      catalogId: DRAFT_PLACE_ID,
      content: content(
        'مکان پیش‌نویس',
        'Draft Place',
        'این رکورد هرگز نباید در مسیرهای عمومی دیده شود.',
        'This record must never appear on public routes.',
      ) as Prisma.InputJsonValue,
    },
  });
  await prisma.catalog.update({
    where: { id: DRAFT_PLACE_ID },
    data: { draftVersionId: DRAFT_VERSION_ID },
  });

  console.log(`Seeded ${records.length} published records and 1 draft-only record.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
