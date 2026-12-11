import { z } from 'zod';

export const mediaMetadataSchema = z.object({
  sourceUrl: z.string().url().max(2048),
  creator: z.string().trim().min(1).max(200),
  license: z.string().trim().min(1).max(200),
  attribution: z.string().trim().min(1).max(500),
});

export type MediaMetadataInput = z.infer<typeof mediaMetadataSchema>;
