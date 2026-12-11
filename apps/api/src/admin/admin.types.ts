import { z } from 'zod';
import {
  catalogSourceSchema,
  localizedTextSchema,
} from '../catalog/catalog.types';

export const adminMediaLinkSchema = z.object({
  mediaId: z.string().uuid(),
  position: z.number().int().min(0),
  altFa: z.string().trim().min(1).max(300),
  altEn: z.string().trim().min(1).max(300),
});

export const adminDraftSchema = z
  .object({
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
    suggestedMinutes: z.number().int().min(1).max(1440).optional(),
    sources: z.array(catalogSourceSchema).max(20).default([]),
    media: z.array(adminMediaLinkSchema).max(12).default([]),
  })
  .superRefine((value, context) => {
    const mediaIds = new Set<string>();
    const positions = new Set<number>();
    for (const link of value.media) {
      if (mediaIds.has(link.mediaId)) {
        context.addIssue({
          code: 'custom',
          path: ['media'],
          message: 'Duplicate media ID',
        });
      }
      if (positions.has(link.position)) {
        context.addIssue({
          code: 'custom',
          path: ['media'],
          message: 'Duplicate media position',
        });
      }
      mediaIds.add(link.mediaId);
      positions.add(link.position);
    }
  });

export const catalogCreateSchema = z.object({
  kind: z.enum(['destination', 'category', 'place']),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100),
  destinationId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  draft: adminDraftSchema,
});

export type AdminDraft = z.infer<typeof adminDraftSchema>;
export type CatalogCreateInput = z.infer<typeof catalogCreateSchema>;

export function toStoredContent(draft: AdminDraft) {
  return {
    translations: draft.translations,
    ...(draft.coordinates ? { coordinates: draft.coordinates } : {}),
    ...(draft.suggestedMinutes ? { suggestedMinutes: draft.suggestedMinutes } : {}),
    sources: draft.sources,
  };
}
