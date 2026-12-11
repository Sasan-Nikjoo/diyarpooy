import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  PUBLIC_ORIGIN: z.string().url().default('http://localhost:3000'),
  TRUSTED_ORIGINS: z.string().optional(),
  DATABASE_URL: z.string().min(1),
  SESSION_HMAC_SECRET: z.string().min(32),
  CSRF_SECRET: z.string().min(32),
  RATE_LIMIT_SECRET: z.string().min(32),
  SESSION_COOKIE_NAME: z.string().min(1).default('diyarpooy_session'),
  CSRF_COOKIE_NAME: z.string().min(1).default('diyarpooy_csrf'),
  SESSION_IDLE_HOURS: z.coerce.number().int().positive().default(24),
  SESSION_ABSOLUTE_DAYS: z.coerce.number().int().positive().default(7),
  ADMIN_SESSION_IDLE_MINUTES: z.coerce.number().int().positive().default(30),
  ADMIN_SESSION_ABSOLUTE_HOURS: z.coerce.number().int().positive().default(8),
  VERIFICATION_TTL_HOURS: z.coerce.number().int().positive().default(24),
  RESET_TTL_MINUTES: z.coerce.number().int().positive().default(15),
  CSRF_TTL_MINUTES: z.coerce.number().int().positive().default(60),
  SMTP_HOST: z.string().min(1).default('localhost'),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(1025),
  SMTP_SECURE: z
    .string()
    .default('false')
    .transform((value) => value === 'true'),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().min(1).default('Diyarpooy <no-reply@localhost>'),
  S3_ENDPOINT: z.string().url().default('http://127.0.0.1:9000'),
  S3_REGION: z.string().min(1).default('us-east-1'),
  S3_BUCKET: z.string().min(1).default('diyarpooy-media'),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_FORCE_PATH_STYLE: z
    .string()
    .default('true')
    .transform((value) => value === 'true'),
});

export type Env = z.infer<typeof envSchema> & {
  trustedOrigins: string[];
};

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const origins = (
    parsed.data.TRUSTED_ORIGINS ?? `${parsed.data.PUBLIC_ORIGIN},http://localhost:3002`
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const trustedOrigins = z.array(z.string().url()).min(1).parse(origins);

  return {
    ...parsed.data,
    trustedOrigins,
  };
}
