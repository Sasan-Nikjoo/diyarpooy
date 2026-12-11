import { defineConfig } from 'vitest/config';

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://diyarpooy:diyarpooy_dev_password@localhost:5432/diyarpooy_test';

process.env.DATABASE_URL = testDatabaseUrl;

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.integration.spec.ts'],
    fileParallelism: false,
    hookTimeout: 120_000,
    testTimeout: 60_000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDatabaseUrl,
      PUBLIC_ORIGIN: 'http://localhost:3002',
      TRUSTED_ORIGINS: 'http://localhost:3000,http://localhost:3002',
      SESSION_HMAC_SECRET: 'test-session-hmac-secret-1234567890-abcdef',
      CSRF_SECRET: 'test-csrf-secret-1234567890-abcdefgh',
      RATE_LIMIT_SECRET: 'test-rate-limit-secret-1234567890-abcdef',
      SMTP_HOST: '127.0.0.1',
      SMTP_PORT: process.env.SMTP_PORT ?? '3525',
      SMTP_SECURE: 'false',
      MAIL_FROM: 'Diyarpooy <no-reply@localhost>',
      MAILPIT_URL: process.env.MAILPIT_URL ?? 'http://localhost:8025',
      S3_ENDPOINT: 'http://127.0.0.1:9000',
      S3_REGION: 'us-east-1',
      S3_BUCKET: 'diyarpooy-media',
      S3_ACCESS_KEY: process.env.S3_ACCESS_KEY ?? 'minioadmin',
      S3_SECRET_KEY: process.env.S3_SECRET_KEY ?? 'minioadmin',
      S3_FORCE_PATH_STYLE: 'true',
    },
  },
});
