import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { getMeServer } from '@/lib/auth-server';
import { LogoutButton } from './logout-button';

export async function AuthStatus({ locale }: { locale: string }) {
  const [me, t] = await Promise.all([
    getMeServer(),
    getTranslations({ locale, namespace: 'Nav' }),
  ]);

  if (!me) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href={`/${locale}/login`}
          className="rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand"
        >
          {t('login')}
        </Link>
        <Link
          href={`/${locale}/register`}
          className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-ivory transition hover:bg-teal"
        >
          {t('register')}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {me.role === 'admin' ? (
        <Link
          href={`/${locale}/admin`}
          className="rounded-lg px-3 py-2 text-sm font-medium text-teal underline"
        >
          {t('admin')}
        </Link>
      ) : null}
      <span className="max-w-40 truncate rounded-lg bg-sand/60 px-3 py-2 text-sm font-medium text-brand">
        <bdi>{me.displayName}</bdi>
      </span>
      <LogoutButton />
    </div>
  );
}
