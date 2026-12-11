import { PrismaClient, UserRole } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { hashPassword } from '../src/auth/password';

const prisma = new PrismaClient();

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing ${name}. Set ADMIN_EMAIL and ADMIN_PASSWORD (and optionally ADMIN_DISPLAY_NAME/ADMIN_LOCALE).`,
    );
  }
  return value;
}

async function main(): Promise<void> {
  const email = required('ADMIN_EMAIL').toLowerCase();
  const password = required('ADMIN_PASSWORD');
  const displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || 'Diyarpooy Admin';
  const locale = process.env.ADMIN_LOCALE === 'en' ? 'en' : 'fa';

  if (password.length < 12 || password.length > 128) {
    throw new Error('ADMIN_PASSWORD must be between 12 and 128 characters.');
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.upsert({
    where: { emailNormalized: email },
    create: {
      id: randomUUID(),
      emailNormalized: email,
      passwordHash,
      displayName,
      locale,
      role: UserRole.admin,
      verifiedAt: new Date(),
    },
    update: {
      passwordHash,
      displayName,
      locale,
      role: UserRole.admin,
      verifiedAt: new Date(),
    },
  });

  await prisma.session.deleteMany({ where: { userId: user.id } });
  console.log('Admin account created or updated; existing sessions revoked.');
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
