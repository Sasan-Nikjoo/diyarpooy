import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type {
  CategorySummary,
  DestinationDetail,
  DestinationSummary,
  Locale,
  PageResponse,
  PlaceDetail,
  PlaceSummary,
} from './catalog.types';
import { PrismaService } from '../platform/prisma/prisma.service';
import { normalizeSearchText } from './catalog.search';
import { catalogContentSchema, type CatalogContent } from './catalog.types';

const catalogInclude = {
  publishedVersion: true,
  destination: { include: { publishedVersion: true } },
  category: { include: { publishedVersion: true } },
} satisfies Prisma.CatalogInclude;

type CatalogRow = Prisma.CatalogGetPayload<{ include: typeof catalogInclude }>;

const destinationInclude = {
  publishedVersion: true,
  places: {
    where: { publishedVersionId: { not: null } },
    select: { id: true },
  },
} satisfies Prisma.CatalogInclude;

type DestinationRow = Prisma.CatalogGetPayload<{ include: typeof destinationInclude }>;

const collators: Record<Locale, Intl.Collator> = {
  fa: new Intl.Collator('fa', { sensitivity: 'base' }),
  en: new Intl.Collator('en', { sensitivity: 'base' }),
};

function findLocalizedText(
  content: CatalogContent,
  locale: Locale,
): CatalogContent['translations'][Locale] {
  return content.translations[locale];
}

@Injectable()
export class CatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listDestinations(
    locale: Locale,
    page: number,
    pageSize: number,
  ): Promise<PageResponse<DestinationSummary>> {
    const rows = await this.prisma.catalog.findMany({
      where: { kind: 'destination', publishedVersionId: { not: null } },
      include: destinationInclude,
    });

    const items = rows
      .map((row) => this.toDestinationSummary(row, locale))
      .sort(
        (a, b) =>
          collators[locale].compare(normalizeSearchText(a.name), normalizeSearchText(b.name)) ||
          a.id.localeCompare(b.id),
      );

    return this.paginate(items, page, pageSize);
  }

  async getDestinationBySlug(slug: string, locale: Locale): Promise<DestinationDetail> {
    const row = await this.prisma.catalog.findUnique({
      where: { kind_slug: { kind: 'destination', slug } },
      include: {
        publishedVersion: true,
        places: {
          where: { publishedVersionId: { not: null } },
          include: catalogInclude,
        },
      },
    });

    if (!row || !row.publishedVersion) {
      throw this.notFound();
    }

    const places = row.places
      .map((place) => this.toPlaceSummary(place, locale))
      .sort(
        (a, b) =>
          collators[locale].compare(normalizeSearchText(a.name), normalizeSearchText(b.name)) ||
          a.id.localeCompare(b.id),
      );

    return {
      ...this.toDestinationSummary(row, locale),
      places,
    };
  }

  async listPlaces(
    locale: Locale,
    filters: { q?: string; destinationSlug?: string; categorySlug?: string },
    page: number,
    pageSize: number,
  ): Promise<PageResponse<PlaceSummary>> {
    const where: Prisma.CatalogWhereInput = {
      kind: 'place',
      publishedVersionId: { not: null },
      ...(filters.destinationSlug
        ? {
            destination: {
              is: { slug: filters.destinationSlug, publishedVersionId: { not: null } },
            },
          }
        : {}),
      ...(filters.categorySlug
        ? {
            category: {
              is: { slug: filters.categorySlug, publishedVersionId: { not: null } },
            },
          }
        : {}),
    };

    const rows = await this.prisma.catalog.findMany({ where, include: catalogInclude });
    const normalizedQuery = filters.q ? normalizeSearchText(filters.q) : null;

    const items = rows
      .map((row) => this.toPlaceSummary(row, locale))
      .filter(
        (item) => !normalizedQuery || normalizeSearchText(item.name).includes(normalizedQuery),
      )
      .sort(
        (a, b) =>
          collators[locale].compare(normalizeSearchText(a.name), normalizeSearchText(b.name)) ||
          a.id.localeCompare(b.id),
      );

    return this.paginate(items, page, pageSize);
  }

  async getPlaceBySlug(slug: string, locale: Locale): Promise<PlaceDetail> {
    const row = await this.prisma.catalog.findUnique({
      where: { kind_slug: { kind: 'place', slug } },
      include: catalogInclude,
    });

    if (
      !row ||
      !row.publishedVersion ||
      !row.destination?.publishedVersion ||
      !row.category?.publishedVersion
    ) {
      throw this.notFound();
    }

    const content = this.parseContent(row.publishedVersion.content);
    const text = findLocalizedText(content, locale);

    return {
      ...this.toPlaceSummary(row, locale),
      address: text.address,
      visitingNotes: text.visitingNotes,
      sources: content.sources ?? [],
    };
  }

  async listCategories(
    locale: Locale,
    page: number,
    pageSize: number,
  ): Promise<PageResponse<CategorySummary>> {
    const rows = await this.prisma.catalog.findMany({
      where: { kind: 'category', publishedVersionId: { not: null } },
      include: { publishedVersion: true },
    });

    const items = rows
      .filter((row) => row.publishedVersion)
      .map((row) => {
        const content = this.parseContent(row.publishedVersion!.content);
        return {
          id: row.id,
          slug: row.slug,
          name: findLocalizedText(content, locale).name,
        };
      })
      .sort(
        (a, b) =>
          collators[locale].compare(normalizeSearchText(a.name), normalizeSearchText(b.name)) ||
          a.id.localeCompare(b.id),
      );

    return this.paginate(items, page, pageSize);
  }

  private toDestinationSummary(row: DestinationRow, locale: Locale): DestinationSummary {
    if (!row.publishedVersion) {
      throw new Error('Published destination version missing');
    }
    const content = this.parseContent(row.publishedVersion.content);
    const text = findLocalizedText(content, locale);
    return {
      id: row.id,
      slug: row.slug,
      name: text.name,
      description: text.description,
      coordinates: content.coordinates ?? null,
      fixture: content.fixture === true,
      placeCount: row.places.length,
    };
  }

  private toPlaceSummary(row: CatalogRow, locale: Locale): PlaceSummary {
    if (!row.publishedVersion) {
      throw new Error('Published place version missing');
    }
    const content = this.parseContent(row.publishedVersion.content);
    const text = findLocalizedText(content, locale);

    const categoryVersion = row.category?.publishedVersion;
    const category =
      row.category && categoryVersion
        ? this.toCategorySummary(
            row.category.id,
            row.category.slug,
            categoryVersion.content,
            locale,
          )
        : null;

    const destinationVersion = row.destination?.publishedVersion;
    const destination =
      row.destination && destinationVersion
        ? {
            id: row.destination.id,
            slug: row.destination.slug,
            name: findLocalizedText(this.parseContent(destinationVersion.content), locale).name,
          }
        : null;

    return {
      id: row.id,
      slug: row.slug,
      name: text.name,
      description: text.description,
      coordinates: content.coordinates ?? null,
      fixture: content.fixture === true,
      category,
      destination,
    };
  }

  private toCategorySummary(
    id: string,
    slug: string,
    content: Prisma.JsonValue,
    locale: Locale,
  ): CategorySummary {
    const parsed = this.parseContent(content);
    return { id, slug, name: findLocalizedText(parsed, locale).name };
  }

  private parseContent(content: Prisma.JsonValue): CatalogContent {
    const parsed = catalogContentSchema.safeParse(content);
    if (!parsed.success) {
      throw new Error('Published catalog content is invalid');
    }
    return parsed.data;
  }

  private notFound(): NotFoundException {
    return new NotFoundException({ code: 'NOT_FOUND', messageKey: 'errors.notFound' });
  }

  private paginate<T>(items: T[], page: number, pageSize: number): PageResponse<T> {
    const start = (page - 1) * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      total: items.length,
      page,
      pageSize,
    };
  }
}
