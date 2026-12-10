import { PrismaClient } from '@prisma/client';
import { execFileSync } from 'node:child_process';

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://diyarpooy:diyarpooy_dev_password@localhost:5432/diyarpooy_test';

const testUrl = new URL(testDatabaseUrl);
const databaseName = testUrl.pathname.replace(/^\//, '');

if (!/^[a-z0-9_]+$/.test(databaseName)) {
  throw new Error(`Unsafe test database name: ${databaseName}`);
}

const adminUrl = new URL(testUrl);
adminUrl.pathname = '/postgres';

async function ensureDatabase(): Promise<void> {
  const admin = new PrismaClient({
    datasources: { db: { url: adminUrl.toString() } },
  });

  try {
    const rows = await admin.$queryRaw<Array<{ exists: boolean }>>`
      SELECT EXISTS(SELECT 1 FROM pg_database WHERE datname = ${databaseName}) AS exists
    `;
    if (!rows[0]?.exists) {
      await admin.$executeRawUnsafe(`CREATE DATABASE "${databaseName}"`);
      console.log(`Created test database ${databaseName}.`);
    } else {
      console.log(`Test database ${databaseName} already exists.`);
    }
  } finally {
    await admin.$disconnect();
  }
}

function run(command: string, args: string[]): void {
  execFileSync(command, args, {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
}

async function main(): Promise<void> {
  await ensureDatabase();
  const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
  run(pnpm, ['exec', 'prisma', 'migrate', 'deploy']);
  run(pnpm, ['exec', 'tsx', 'prisma/seed.ts']);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
