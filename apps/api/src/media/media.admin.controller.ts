import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiCookieAuth,
  ApiOperation,
  ApiParam,
  ApiProduces,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { AdminGuard } from '../auth/admin.guard';
import { parseOrThrow } from '../auth/auth.dto';
import { MediaService } from './media.service';
import { mediaMetadataSchema } from './media.types';

function parsePage(value: string | undefined): number {
  if (value === undefined) {
    return 1;
  }
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) {
    throw new BadRequestException({ code: 'INVALID_PAGE', messageKey: 'errors.invalidPage' });
  }
  return page;
}

function parsePageSize(value: string | undefined): number {
  if (value === undefined) {
    return 12;
  }
  const pageSize = Number(value);
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) {
    throw new BadRequestException({
      code: 'INVALID_PAGE_SIZE',
      messageKey: 'errors.invalidPageSize',
    });
  }
  return pageSize;
}

@ApiTags('admin-media')
@ApiCookieAuth('diyarpooy_session')
@UseGuards(AdminGuard)
@Controller('admin/media')
export class AdminMediaController {
  constructor(@Inject(MediaService) private readonly media: MediaService) {}

  @Get()
  @ApiOperation({ summary: 'List media metadata' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  list(@Query('page') pageRaw?: string, @Query('pageSize') pageSizeRaw?: string) {
    return this.media.list(parsePage(pageRaw), parsePageSize(pageSizeRaw));
  }

  @Post()
  @HttpCode(201)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
  @ApiOperation({ summary: 'Upload, validate and transcode a licensed image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'sourceUrl', 'creator', 'license', 'attribution'],
      properties: {
        file: { type: 'string', format: 'binary' },
        sourceUrl: { type: 'string', format: 'uri' },
        creator: { type: 'string' },
        license: { type: 'string' },
        attribution: { type: 'string' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Stored private media metadata' })
  upload(@UploadedFile() file: Express.Multer.File | undefined, @Body() body: unknown) {
    const metadata = parseOrThrow(mediaMetadataSchema, body);
    return this.media.upload(file, metadata);
  }

  @Get(':mediaId')
  @ApiOperation({ summary: 'Preview private media bytes as an administrator' })
  @ApiParam({ name: 'mediaId', format: 'uuid' })
  @ApiProduces('image/jpeg', 'image/webp')
  async preview(@Param('mediaId') mediaId: string, @Res() response: Response): Promise<void> {
    const { media, body } = await this.media.getAdminStream(mediaId);
    response.setHeader('Content-Type', media.mime);
    response.setHeader('Content-Length', media.bytes);
    response.setHeader('Cache-Control', 'no-store');
    body.on('error', () => response.destroy());
    body.pipe(response);
  }
}
