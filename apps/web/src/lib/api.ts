import type {
  CategorySummary,
  DestinationDetail,
  DestinationSummary,
  PageResponse,
  PlaceDetail,
  PlaceSummary,
} from '@diyarpooy/contracts';

const API_BASE_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:3001';

export class ApiNotFoundError extends Error {
  constructor() {
    super('Not found');
    this.name = 'ApiNotFoundError';
  }
}

export class ApiRequestError extends Error {
  constructor(readonly status: number) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiRequestError';
  }
}

async function getJson<T>(
  path: string,
  locale: string,
  params: Record<string, string | number | undefined> = {},
): Promise<T> {
  const url = new URL(`${API_BASE_URL}/api/v1${path}`);
  url.searchParams.set('locale', locale);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url, { cache: 'no-store' });
  if (response.status === 404) {
    throw new ApiNotFoundError();
  }
  if (!response.ok) {
    throw new ApiRequestError(response.status);
  }
  return (await response.json()) as T;
}

export function fetchDestinations(locale: string): Promise<PageResponse<DestinationSummary>> {
  return getJson('/destinations', locale, { pageSize: 50 });
}

export function fetchDestination(locale: string, slug: string): Promise<DestinationDetail> {
  return getJson(`/destinations/${encodeURIComponent(slug)}`, locale);
}

export function fetchPlaces(
  locale: string,
  filters: { q?: string; destinationSlug?: string; categorySlug?: string; page?: number } = {},
): Promise<PageResponse<PlaceSummary>> {
  return getJson('/places', locale, {
    q: filters.q,
    destinationSlug: filters.destinationSlug,
    categorySlug: filters.categorySlug,
    page: filters.page ?? 1,
    pageSize: 12,
  });
}

export function fetchPlace(locale: string, slug: string): Promise<PlaceDetail> {
  return getJson(`/places/${encodeURIComponent(slug)}`, locale);
}

export function fetchCategories(locale: string): Promise<PageResponse<CategorySummary>> {
  return getJson('/categories', locale, { pageSize: 50 });
}
