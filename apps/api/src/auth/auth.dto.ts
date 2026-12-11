import { BadRequestException } from '@nestjs/common';
import { z } from 'zod';

const emailSchema = z.string().trim().email().max(254);
const passwordSchema = z.string().min(12).max(128);
const localeSchema = z.enum(['fa', 'en']);
const tokenSchema = z.string().min(20).max(512);

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: z.string().trim().min(1).max(80),
  locale: localeSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(128),
});

export const emailRequestSchema = z.object({
  email: emailSchema,
  locale: localeSchema,
});

export const verifyEmailSchema = z.object({
  token: tokenSchema,
});

export const resetPasswordSchema = z.object({
  token: tokenSchema,
  password: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown): T {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    throw new BadRequestException({
      code: 'INVALID_INPUT',
      messageKey: 'errors.invalidInput',
      fieldErrors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        messageKey: 'errors.invalidField',
      })),
    });
  }
  return parsed.data;
}
