import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CatalogKind, Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { catalogContentSchema } from '../catalog/catalog.types';
import { PrismaService } from '../platform/prisma/prisma.service';
import type { AdminDraft, CatalogCreateInput } from './admin.types';
import { toStoredContent } from './admin.types';

const versionInclude = {
  media: {
    include: { media: true },
    orderBy: { position: 'asc' },
  },
} satisfies Prisma.CatalogVersionInclude;

const adminInclude = {
  draftVersion: { include: versionInclude },
  publishedVersion: { include: versionInclude },
} satisfies Prisma.CatalogInclude;

type AdminRow = Prisma.CatalogGetPayload<{ include: typeof adminInclude }>;
type AdminVersion = Prisma.CatalogVersionGetPayload<{ include: typeof versionInclude }>;

export type AdminStatus = 'draft' | 'published' | 'unpublished';

@Injectable()
export class AdminCatalogService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(
    filters: { kind?: CatalogKind; status?: AdminStatus; q?: string },
    page: number,
    pageSize: number,
  ) {
    const rows = await this.prisma.catalog.findMany({
      where: filters.kind ? { kind: filters.kind } : {},
      include: adminInclude,
      orderBy: [{ kind: 'asc' }, { slug: 'asc' }],
    });

    const query = filters.q?.trim().toLowerCase();
    const filtered = rows
      .filter((row) => {
        if (!filters.status) {
          return true;
        }
        if (filters.status === 'published') {
          return row.publishedVersionId !== null;
        }
        if (filters.status === 'unpublished') {
          return row.publishedVersionId === null;
        }
        return row.draftVersionId !== null && row.draftVersionId !== row.publishedVersionId;
      })
      .filter((row) => {
        if (!query) {
          return true;
        }
        const names = [row.slug];
        for (const version of [row.draftVersion, row.publishedVersion]) {
          if (!version) continue;
          const parsed = catalogContentSchema.safeParse(version.content);
          if (parsed.success) {
            names.push(parsed.data.translations.fa.name, parsed.data.translations.en.name);
          }
        }
        return names.some((name) => name.toLowerCase().includes(query));
      });

    return {
      items: filtered.slice((page - 1) * pageSize, page * pageSize).map((row) => this.toAdmin(row)),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  async get(id: string) {
    const row = await this.prisma.catalog.findUnique({
      where: { id },
      include: adminInclude,
    });
    if (!row) {
      throw this.notFound();
    }
    return this.toAdmin(row);
  }

  async create(input: CatalogCreateInput) {
    await this.assertParentRules(input.kind, input.destinationId, input.categoryId);

    try {
      const id = await this.prisma.$transaction(async (tx) => {
        const catalogId = randomUUID();
        const versionId = randomUUID();
        await tx.catalog.create({
          data: {
            id: catalogId,
            kind: input.kind,
            slug: input.slug,
            destinationId: input.destinationId,
            categoryId: input.categoryId,
            revision: 1,
          },
        });
        await this.assertMediaExist(tx, input.draft.media.map((link) => link.mediaId));
        await tx.catalogVersion.create({
          data: {
            id: versionId,
            catalogId,
            content: toStoredContent(input.draft) as Prisma.InputJsonValue,
          },
        });
        if (input.draft.media.length > 0) {
          await tx.versionMedia.createMany({
            data: input.draft.media.map((link) => ({
              versionId,
              mediaId: link.mediaId,
              position: link.position,
              altFa: link.altFa,
              altEn: link.altEn,
            })),
          });
        }
        await tx.catalog.update({
          where: { id: catalogId },
          data: { draftVersionId: versionId },
        });
        return catalogId;
      });
      return this.get(id);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException({ code: 'SLUG_CONFLICT', messageKey: 'errors.slugConflict' });
      }
      throw error;
    }
  }

  async update(id: string, draft: AdminDraft, expectedRevision: number) {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM catalog WHERE id = ${id}::uuid FOR UPDATE`;
      const row = await tx.catalog.findUnique({ where: { id } });
      if (!row) {
        throw this.notFound();
      }
      if (row.revision !== expectedRevision) {
        throw this.staleRevision();
      }
      await this.assertMediaExist(tx, draft.media.map((link) => link.mediaId));
      const versionId = randomUUID();
      await tx.catalogVersion.create({
        data: {
          id: versionId,
          catalogId: id,
          content: toStoredContent(draft) as Prisma.InputJsonValue,
        },
      });
      if (draft.media.length > 0) {
        await tx.versionMedia.createMany({
          data: draft.media.map((link) => ({
            versionId,
            mediaId: link.mediaId,
            position: link.position,
            altFa: link.altFa,
            altEn: link.altEn,
          })),
        });
      }
      await tx.catalog.update({
        where: { id },
        data: { draftVersionId: versionId, revision: { increment: 1 } },
      });
    });
    return this.get(id);
  }

  async publish(id: string, expectedRevision: number) {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM catalog WHERE id = ${id}::uuid FOR UPDATE`;
      const row = await tx.catalog.findUnique({
        where: { id },
        include: { draftVersion: { include: versionInclude } },
      });
      if (!row) {
        throw this.notFound();
      }
      if (row.revision !== expectedRevision) {
        throw this.staleRevision();
      }
      if (!row.draftVersion) {
        throw new BadRequestException({ code: 'NO_DRAFT', messageKey: 'errors.noDraft' });
      }

      const content = catalogContentSchema.safeParse(row.draftVersion.content);
      if (!content.success) {
        throw new BadRequestException({
          code: 'INVALID_DRAFT',
          messageKey: 'errors.invalidDraft',
        });
      }
      if ((content.data.sources ?? []).length === 0) {
        throw new BadRequestException({
          code: 'PUBLICATION_INCOMPLETE',
          messageKey: 'errors.publicationIncomplete',
        });
      }
      if (row.kind !== CatalogKind.category && row.draftVersion.media.length === 0) {
        throw new BadRequestException({
          code: 'PUBLICATION_INCOMPLETE',
          messageKey: 'errors.publicationIncomplete',
        });
      }
      if (row.kind === CatalogKind.place && !content.data.coordinates) {
        throw new BadRequestException({
          code: 'PUBLICATION_INCOMPLETE',
          messageKey: 'errors.publicationIncomplete',
        });
      }

      if (row.kind === CatalogKind.place) {
        const parents = await tx.catalog.findMany({
          where: { id: { in: [row.destinationId!, row.categoryId!] } },
          select: { id: true, kind: true, publishedVersionId: true },
        });
        const destination = parents.find((parent) => parent.kind === CatalogKind.destination);
        const category = parents.find((parent) => parent.kind === CatalogKind.category);
        if (!destination?.publishedVersionId || !category?.publishedVersionId) {
          throw new BadRequestException({
            code: 'PARENT_NOT_PUBLISHED',
            messageKey: 'errors.parentNotPublished',
          });
        }
      }

      await tx.catalog.update({
        where: { id },
        data: { publishedVersionId: row.draftVersionId, revision: { increment: 1 } },
      });
    });
    return this.get(id);
  }

  async unpublish(id: string, expectedRevision: number) {
    await this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM catalog WHERE id = ${id}::uuid FOR UPDATE`;
      const row = await tx.catalog.findUnique({ where: { id } });
      if (!row) {
        throw this.notFound();
      }
      if (row.revision !== expectedRevision) {
        throw this.staleRevision();
      }
      if (!row.publishedVersionId) {
        throw new ConflictException({
          code: 'NOT_PUBLISHED',
          messageKey: 'errors.notPublished',
        });
      }

      const publishedChildren = await tx.catalog.count({
        where: {
          publishedVersionId: { not: null },
          OR: [{ destinationId: id }, { categoryId: id }],
        },
      });
      if (publishedChildren > 0) {
        throw new ConflictException({
          code: 'PUBLISHED_CHILDREN',
          messageKey: 'errors.publishedChildren',
        });
      }

      await tx.catalog.update({
        where: { id },
        data: { publishedVersionId: null, revision: { increment: 1 } },
      });
    });
    return this.get(id);
  }

  private toAdmin(row: AdminRow) {
    return {
      id: row.id,
      kind: row.kind,
      slug: row.slug,
      destinationId: row.destinationId,
      categoryId: row.categoryId,
      revision: row.revision,
      draft: row.draftVersion ? this.toDraft(row.draftVersion) : null,
      published: row.publishedVersion ? this.toDraft(row.publishedVersion) : null,
      updatedAt: row.updatedAt.toISOString(),
    };
  }

  private toDraft(version: AdminVersion) {
    const content = catalogContentSchema.parse(version.content);
    return {
      translations: content.translations,
      coordinates: content.coordinates,
      suggestedMinutes: content.suggestedMinutes,
      sources: content.sources ?? [],
      media: version.media.map((link) => ({
        mediaId: link.mediaId,
        position: link.position,
        altFa: link.altFa,
        altEn: link.altEn,
      })),
    };
  }

  private async assertParentRules(
    kind: CatalogKind,
    destinationId?: string,
    categoryId?: string,
  ): Promise<void> {
    if (kind === CatalogKind.place) {
      if (!destinationId || !categoryId) {
        throw new BadRequestException({
          code: 'PARENT_REQUIRED',
          messageKey: 'errors.parentRequired',
        });
      }
      const parents = await this.prisma.catalog.findMany({
        where: { id: { in: [destinationId, categoryId] } },
        select: { id: true, kind: true },
      });
      const destination = parents.find((parent) => parent.kind === CatalogKind.destination);
      const category = parents.find((parent) => parent.kind === CatalogKind.category);
      if (!destination || !category) {
        throw new BadRequestException({
          code: 'INVALID_PARENT',
          messageKey: 'errors.invalidParent',
        });
      }
      return;
    }

    if (destinationId || categoryId) {
      throw new BadRequestException({
        code: 'INVALID_PARENT',
        messageKey: 'errors.invalidParent',
      });
    }
  }

  private async assertMediaExist(
    tx: Prisma.TransactionClient,
    mediaIds: string[],
  ): Promise<void> {
    if (mediaIds.length === 0) {
      return;
    }
    const count = await tx.media.count({ where: { id: { in: mediaIds } } });
    if (count !== new Set(mediaIds).size) {
      throw new BadRequestException({
        code: 'INVALID_MEDIA',
        messageKey: 'errors.invalidMedia',
      });
    }
  }

  private notFound(): NotFoundException {
    return new NotFoundException({ code: 'NOT_FOUND', messageKey: 'errors.notFound' });
  }

  private staleRevision(): ConflictException {
    return new ConflictException({
      code: 'STALE_REVISION',
      messageKey: 'errors.staleRevision',
    });
  }
}
