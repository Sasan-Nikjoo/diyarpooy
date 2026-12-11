import { BadRequestException, Controller, Get, Inject, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { Locale } from './catalog.types';
import { CatalogService } from './catalog.service';

function parseLocale(value: string | undefined): Locale {
  const candidate = value ?? 'fa';
  if (candidate !== 'fa' && candidate !== 'en') {
    throw new BadRequestException({
      code: 'INVALID_LOCALE',
      messageKey: 'errors.invalidLocale',
    });
  }
  return candidate;
}

function parsePage(value: string | undefined): number {
  if (value === undefined) {
    return 1;
  }
  const page = Number(value);
  if (!Number.isInteger(page) || page < 1) {
    throw new BadRequestException({
      code: 'INVALID_PAGE',
      messageKey: 'errors.invalidPage',
    });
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

function parseQuery(value: string | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  const query = value.trim();
  if (query.length > 100) {
    throw new BadRequestException({
      code: 'INVALID_QUERY',
      messageKey: 'errors.invalidQuery',
    });
  }
  return query.length > 0 ? query : undefined;
}

@ApiTags('catalog')
@Controller()
export class CatalogController {
  constructor(@Inject(CatalogService) private readonly catalog: CatalogService) {}

  @Get('destinations')
  @ApiOperation({ summary: 'List published destinations' })
  @ApiQuery({ name: 'locale', required: false, enum: ['fa', 'en'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: '1-50' })
  listDestinations(
    @Query('locale') localeRaw?: string,
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
  ) {
    return this.catalog.listDestinations(
      parseLocale(localeRaw),
      parsePage(pageRaw),
      parsePageSize(pageSizeRaw),
    );
  }

  @Get('destinations/:slug')
  @ApiOperation({ summary: 'Get a published destination and its places' })
  @ApiQuery({ name: 'locale', required: false, enum: ['fa', 'en'] })
  getDestination(@Param('slug') slug: string, @Query('locale') localeRaw?: string) {
    return this.catalog.getDestinationBySlug(slug, parseLocale(localeRaw));
  }

  @Get('places')
  @ApiOperation({ summary: 'List and search published places' })
  @ApiQuery({ name: 'locale', required: false, enum: ['fa', 'en'] })
  @ApiQuery({ name: 'q', required: false, description: 'Search name, max 100 chars' })
  @ApiQuery({ name: 'destinationSlug', required: false })
  @ApiQuery({ name: 'categorySlug', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: '1-50' })
  listPlaces(
    @Query('locale') localeRaw?: string,
    @Query('q') qRaw?: string,
    @Query('destinationSlug') destinationSlugRaw?: string,
    @Query('categorySlug') categorySlugRaw?: string,
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
  ) {
    return this.catalog.listPlaces(
      parseLocale(localeRaw),
      {
        q: parseQuery(qRaw),
        destinationSlug: destinationSlugRaw?.trim() || undefined,
        categorySlug: categorySlugRaw?.trim() || undefined,
      },
      parsePage(pageRaw),
      parsePageSize(pageSizeRaw),
    );
  }

  @Get('places/:slug')
  @ApiOperation({ summary: 'Get a published place detail' })
  @ApiQuery({ name: 'locale', required: false, enum: ['fa', 'en'] })
  getPlace(@Param('slug') slug: string, @Query('locale') localeRaw?: string) {
    return this.catalog.getPlaceBySlug(slug, parseLocale(localeRaw));
  }

  @Get('categories')
  @ApiOperation({ summary: 'List published categories' })
  @ApiQuery({ name: 'locale', required: false, enum: ['fa', 'en'] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'pageSize', required: false, type: Number, description: '1-50' })
  listCategories(
    @Query('locale') localeRaw?: string,
    @Query('page') pageRaw?: string,
    @Query('pageSize') pageSizeRaw?: string,
  ) {
    return this.catalog.listCategories(
      parseLocale(localeRaw),
      parsePage(pageRaw),
      parsePageSize(pageSizeRaw),
    );
  }
}
