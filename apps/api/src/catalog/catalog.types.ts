import { z } from 'zod';

export type Locale = 'fa' | 'en';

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
  coordinates: { lat: number; lng: number } | null;
  fixture: boolean;
  placeCount: number;
};

export type PlaceSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  coordinates: { lat: number; lng: number } | null;
  fixture: boolean;
  category: CategorySummary | null;
  destination: { id: string; slug: string; name: string } | null;
};

export type PlaceDetail = PlaceSummary & {
  address?: string;
  visitingNotes?: string;
  sources: Array<{
    url: string;
    title: string;
    checkedAt: string;
    license?: string;
    attribution?: string;
  }>;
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


export const localizedTextSchema = z.object({
  name: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(5000),
  address: z.string().trim().max(500).optional(),
  visitingNotes: z.string().trim().max(2000).optional(),
});

export const catalogSourceSchema = z.object({
  url: z.string().url(),
  title: z.string().trim().min(1).max(300),
  checkedAt: z.string().trim().min(1).max(40),
  license: z.string().trim().max(200).optional(),
  attribution: z.string().trim().max(500).optional(),
});

export const catalogContentSchema = z.object({
  fixture: z.boolean().optional(),
  translations: z.object({
    fa: localizedTextSchema,
    en: localizedTextSchema,
  }),
  coordinates: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
  sources: z.array(catalogSourceSchema).max(20).optional(),
  suggestedMinutes: z.number().int().min(1).max(1440).optional(),
});

export type CatalogContent = z.infer<typeof catalogContentSchema>;
