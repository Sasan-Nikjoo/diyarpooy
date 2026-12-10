export const locales = ['fa', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fa';

export function isLocale(value: string | undefined | null): value is Locale {
  return value === 'fa' || value === 'en';
}

export type LocalizedText = {
  name: string;
  description: string;
  address?: string;
  visitingNotes?: string;
};

export type CatalogCoordinates = {
  lat: number;
  lng: number;
};

export type CatalogSource = {
  url: string;
  title: string;
  checkedAt: string;
  license?: string;
  attribution?: string;
};

export type CatalogContent = {
  fixture?: boolean;
  translations: Record<Locale, LocalizedText>;
  coordinates?: CatalogCoordinates;
  sources?: CatalogSource[];
};

export type CategorySummary = {
  id: string;
  slug: string;
  name: string;
};

export type DestinationSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  coordinates: CatalogCoordinates | null;
  fixture: boolean;
  placeCount: number;
};

export type PlaceSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  coordinates: CatalogCoordinates | null;
  fixture: boolean;
  category: CategorySummary | null;
  destination: { id: string; slug: string; name: string } | null;
};

export type PlaceDetail = PlaceSummary & {
  address?: string;
  visitingNotes?: string;
  sources: CatalogSource[];
};

export type DestinationDetail = DestinationSummary & {
  places: PlaceSummary[];
};

export type PageResponse<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type ApiError = {
  code: string;
  messageKey: string;
  requestId: string;
  fieldErrors?: Array<{ field: string; messageKey: string }>;
};

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\u064A/g, '\u06CC')
    .replace(/\u0643/g, '\u06A9')
    .replace(/\s+/g, ' ')
    .trim()
    .toLocaleLowerCase('en-US');
}
