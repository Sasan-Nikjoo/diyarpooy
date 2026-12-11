import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Media } from '@prisma/client';
import { createHash, randomUUID } from 'node:crypto';
import type { Readable } from 'node:stream';
import sharp, { type OutputInfo } from 'sharp';
import { PrismaService } from '../platform/prisma/prisma.service';
import { StorageService } from './storage.service';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_PIXELS = 20_000_000;
const ALLOWED_INPUT = new Set(['image/jpeg', 'image/png', 'image/webp']);

export type MediaMetadata = {
  sourceUrl: string;
  creator: string;
  license: string;
  attribution: string;
};

@Injectable()
export class MediaService {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(StorageService) private readonly storage: StorageService,
  ) {}

  async upload(file: Express.Multer.File | undefined, metadata: MediaMetadata) {
    if (!file) {
      throw new BadRequestException({ code: 'MEDIA_REQUIRED', messageKey: 'errors.mediaRequired' });
    }
    if (!ALLOWED_INPUT.has(file.mimetype)) {
      throw new HttpException(
        { code: 'UNSUPPORTED_MEDIA_TYPE', messageKey: 'errors.unsupportedMedia' },
        HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new HttpException(
        { code: 'PAYLOAD_TOO_LARGE', messageKey: 'errors.tooLarge' },
        HttpStatus.PAYLOAD_TOO_LARGE,
      );
    }

    let output: { data: Buffer; info: OutputInfo };
    try {
      output = await sharp(file.buffer, {
        failOn: 'error',
        limitInputPixels: MAX_PIXELS,
      })
        .rotate()
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new BadRequestException({ code: 'INVALID_IMAGE', messageKey: 'errors.invalidImage' });
    }

    const checksum = createHash('sha256').update(output.data).digest('hex');
    const objectKey = `media/${randomUUID()}.webp`;
    await this.storage.put(objectKey, output.data, 'image/webp');

    try {
      const media = await this.prisma.media.create({
        data: {
          id: randomUUID(),
          objectKey,
          mime: 'image/webp',
          bytes: output.data.byteLength,
          width: output.info.width,
          height: output.info.height,
          checksum,
          sourceUrl: metadata.sourceUrl,
          creator: metadata.creator,
          license: metadata.license,
          attribution: metadata.attribution,
        },
      });
      return this.toMedia(media);
    } catch (error) {
      await this.storage.delete(objectKey).catch(() => undefined);
      throw error;
    }
  }

  async list(page: number, pageSize: number) {
    const [total, rows] = await Promise.all([
      this.prisma.media.count(),
      this.prisma.media.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);
    return { items: rows.map((media) => this.toMedia(media)), total, page, pageSize };
  }

  async getAdmin(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new NotFoundException({ code: 'NOT_FOUND', messageKey: 'errors.notFound' });
    }
    return this.toMedia(media);
  }

  async getAdminStream(id: string): Promise<{ media: Media; body: Readable }> {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (!media) {
      throw new NotFoundException({ code: 'NOT_FOUND', messageKey: 'errors.notFound' });
    }
    const object = await this.storage.get(media.objectKey);
    return { media, body: object.body };
  }

  async getPublicStream(id: string): Promise<{ media: Media; body: Readable }> {
    const media = await this.prisma.media.findUnique({
      where: { id },
      include: {
        versionMedia: {
          include: {
            version: {
              include: { publishedFor: true },
            },
          },
        },
      },
    });
    if (!media || !media.versionMedia.some((link) => link.version.publishedFor !== null)) {
      throw new NotFoundException({ code: 'NOT_FOUND', messageKey: 'errors.notFound' });
    }
    const object = await this.storage.get(media.objectKey);
    return { media, body: object.body };
  }

  toMedia(media: Media) {
    return {
      id: media.id,
      mime: media.mime,
      bytes: media.bytes,
      width: media.width,
      height: media.height,
      sourceUrl: media.sourceUrl,
      creator: media.creator,
      license: media.license,
      attribution: media.attribution,
    };
  }
}
