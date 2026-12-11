import { Controller, Get, Inject, Param, Res } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { MediaService } from './media.service';

@ApiTags('media')
@Controller('media')
export class MediaController {
  constructor(@Inject(MediaService) private readonly media: MediaService) {}

  @Get(':mediaId')
  @ApiOperation({ summary: 'Serve bytes only when a published catalog version references the media' })
  @ApiParam({ name: 'mediaId', format: 'uuid' })
  @ApiProduces('image/jpeg', 'image/webp')
  @ApiResponse({ status: 200, description: 'Image bytes' })
  @ApiResponse({ status: 404, description: 'Missing or unpublished media' })
  async get(@Param('mediaId') mediaId: string, @Res() response: Response): Promise<void> {
    const { media, body } = await this.media.getPublicStream(mediaId);
    response.setHeader('Content-Type', media.mime);
    response.setHeader('Content-Length', media.bytes);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('Content-Disposition', 'inline');
    body.on('error', () => response.destroy());
    body.pipe(response);
  }
}
