import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBody,
  ApiCookieAuth,
  ApiHeader,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CatalogKind } from '@prisma/client';
import { AdminGuard } from '../auth/admin.guard';
import { parseOrThrow } from '../auth/auth.dto';
import {
  adminDraftSchema,
  catalogCreateSchema,
} from './admin.types';
import { AdminCatalogService, type AdminStatus } from './admin.service';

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

function parseKind(value: string | undefined): CatalogKind | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value !== CatalogKind.destination && value !== CatalogKind.category && value !== CatalogKind.place) {
    throw new BadRequestException({ code: 'INVALID_KIND', messageKey: 'errors.invalidKind' });
  }
  return value;
}

function parseStatus(value: string | undefined): AdminStatus | undefined {
  if (value === undefined) {
    return undefined;
  }
  if (value !== 'draft' && value !== 'published' && value !== 'unpublished') {
    throw new BadRequestException({ code: 'INVALID_STATUS', messageKey: 'errors.invalidStatus' });
  }
  return value;
}

function parseQuery(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const query = value.trim();
  if (query.length > 100) {
    throw new BadRequestException({ code: 'INVALID_QUERY', messageKey: 'errors.invalidQuery' });
  }
  return query.length > 0 ? query : undefined;
}

function parseIfMatch(value: string | undefined): number {
  if (!value) {
    throw new BadRequestException({
      code: 'MISSING_IF_MATCH',
      messageKey: 'errors.missingIfMatch',
    });
  }
  const match = value.match(/^"?([1-9][0-9]*)"?$/);
  if (!match) {
    throw new BadRequestException({
      code: 'INVALID_IF_MATCH',
      messageKey: 'errors.invalidIfMatch',
    });
  }
  return Number(match[1]);
}

@ApiTags('admin-catalog')
@ApiCookieAuth('diyarpooy_session')
@UseGuards(AdminGuard)
@Controller('admin/catalog')
export class AdminCatalogController {
  constructor(@Inject(AdminCatalogService) private readonly admin: AdminCatalogService) {}

  @Get()
  @ApiOperation({ summary: 'List catalog identities with draft/published state' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number })
  @ApiQuery({ name: 'kind', required: false, enum: Object.values(CatalogKind) })
  @ApiQuery({ name: 'status', required: false, enum: ['draft', 'published', 'unpublished'] })
  @ApiQuery({ name: 'q', required: false })
  list(
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
    @Query('kind') kindRaw?: string,
    @Query('status') statusRaw?: string,
    @Query('q') qRaw?: string,
  ) {
    return this.admin.list(
      {
        kind: parseKind(kindRaw),
        status: parseStatus(statusRaw),
        q: parseQuery(qRaw),
      },
      parsePage(pageRaw),
      parsePageSize(pageSizeRaw),
    );
  }

  @Get(':catalogId')
  @ApiOperation({ summary: 'Read draft and published snapshots' })
  get(@Param('catalogId') catalogId: string) {
    return this.admin.get(catalogId);
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create an identity and its first draft' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['kind', 'slug', 'draft'],
      properties: {
        kind: { type: 'string', enum: ['destination', 'category', 'place'] },
        slug: { type: 'string' },
        destinationId: { type: 'string', format: 'uuid' },
        categoryId: { type: 'string', format: 'uuid' },
        draft: { type: 'object' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Created draft' })
  create(@Body() body: unknown) {
    return this.admin.create(parseOrThrow(catalogCreateSchema, body));
  }

  @Patch(':catalogId')
  @ApiOperation({ summary: 'Replace the draft content with expected revision' })
  @ApiHeader({ name: 'If-Match', required: true, description: 'Expected catalog revision' })
  @ApiResponse({ status: 200, description: 'Updated draft' })
  @ApiResponse({ status: 409, description: 'Stale revision' })
  update(
    @Param('catalogId') catalogId: string,
    @Body() body: unknown,
    @Headers('if-match') ifMatch: string | undefined,
  ) {
    return this.admin.update(catalogId, parseOrThrow(adminDraftSchema, body), parseIfMatch(ifMatch));
  }

  @Post(':catalogId/publish')
  @HttpCode(200)
  @ApiOperation({ summary: 'Promote a validated draft to the public snapshot' })
  @ApiHeader({ name: 'If-Match', required: true, description: 'Expected catalog revision' })
  @ApiResponse({ status: 200, description: 'Published catalog item' })
  @ApiResponse({ status: 400, description: 'Incomplete publication data' })
  publish(
    @Param('catalogId') catalogId: string,
    @Headers('if-match') ifMatch: string | undefined,
  ) {
    return this.admin.publish(catalogId, parseIfMatch(ifMatch));
  }

  @Post(':catalogId/unpublish')
  @HttpCode(200)
  @ApiOperation({ summary: 'Clear the public snapshot while preserving references' })
  @ApiHeader({ name: 'If-Match', required: true, description: 'Expected catalog revision' })
  @ApiResponse({ status: 200, description: 'Unpublished catalog item' })
  @ApiResponse({ status: 409, description: 'Published children or not published' })
  unpublish(
    @Param('catalogId') catalogId: string,
    @Headers('if-match') ifMatch: string | undefined,
  ) {
    return this.admin.unpublish(catalogId, parseIfMatch(ifMatch));
  }
}
