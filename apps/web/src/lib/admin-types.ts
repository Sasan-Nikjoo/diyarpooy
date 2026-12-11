export type AdminKind = 'destination' | 'category' | 'place';
export type AdminStatus = 'draft' | 'published' | 'unpublished';

export type LocalizedText = {
  name: string;
  description: string;
  address?: string;
  visitingNotes?: string;
};

export type AdminSource = {
  url: string;
  title: string;
  checkedAt: string;
  license?: string;
  attribution?: string;
};

export type AdminMediaLink = {
  mediaId: string;
  position: number;
  altFa: string;
  altEn: string;
};

export type AdminDraft = {
  translations: {
    fa: LocalizedText;
    en: LocalizedText;
  };
  coordinates?: { lat: number; lng: number };
  suggestedMinutes?: number;
  sources: AdminSource[];
  media: AdminMediaLink[];
};

export type AdminCatalogItem = {
  id: string;
  kind: AdminKind;
  slug: string;
  destinationId: string | null;
  categoryId: string | null;
  revision: number;
  draft: AdminDraft | null;
  published: AdminDraft | null;
  updatedAt: string;
};

export type MediaItem = {
  id: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  sourceUrl: string;
  creator: string;
  license: string;
  attribution: string;
};

export type AdminPage<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export const adminKinds: AdminKind[] = ['destination', 'category', 'place'];

export function isAdminKind(value: string): value is AdminKind {
  return value === 'destination' || value === 'category' || value === 'place';
}

export function pluralForKind(kind: AdminKind): 'destinations' | 'categories' | 'places' {
  if (kind === 'destination') return 'destinations';
  if (kind === 'category') return 'categories';
  return 'places';
}

export function kindFromPlural(value: string): AdminKind | null {
  if (value === 'destinations') return 'destination';
  if (value === 'categories') return 'category';
  if (value === 'places') return 'place';
  return null;
}

export function itemName(item: AdminCatalogItem, locale: string): string {
  const content = item.draft ?? item.published;
  if (!content) return item.slug;
  return content.translations[locale === 'en' ? 'en' : 'fa'].name;
}

export function itemStatus(item: AdminCatalogItem): AdminStatus {
  if (!item.published) {
    return item.draft ? 'draft' : 'unpublished';
  }
  if (item.draft && JSON.stringify(item.draft) !== JSON.stringify(item.published)) {
    return 'draft';
  }
  return 'published';
}
