import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function readDotEnv(): Record<string, string> {
  const path = join(process.cwd(), '.env');
  if (!existsSync(path)) {
    return {};
  }
  const values: Record<string, string> = {};
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match?.[1]) {
      values[match[1]] = match[2] ?? '';
    }
  }
  return values;
}

export default function globalSetup(): void {
  const fileEnv = readDotEnv();
  const env = {
    ...fileEnv,
    ...process.env,
    ADMIN_EMAIL: 'e2e-admin@example.com',
    ADMIN_PASSWORD: 'E2e admin password 123!',
    ADMIN_DISPLAY_NAME: 'E2E Admin',
    ADMIN_LOCALE: 'en',
  };

  execFileSync(
    process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm',
    ['--filter', '@diyarpooy/api', 'exec', 'tsx', 'prisma/bootstrap-admin.ts'],
    {
      cwd: join(process.cwd(), 'apps', 'api'),
      env,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    },
  );
}
