import Link from 'next/link';
import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { AuthStatus } from './auth-status';
import { LocaleSwitcher } from './locale-switcher';

export async function Header({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'Nav' });

  return (
    <header className="border-b border-border bg-ivory/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link href={`/${locale}`} className="text-xl font-bold tracking-tight text-brand">
          {t('brand')}
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-4">
          <Link
            href={`/${locale}/explore`}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand"
          >
            {t('explore')}
          </Link>
          <Link
            href={`/${locale}#destinations`}
            className="hidden rounded-lg px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand sm:inline-block"
          >
            {t('destinations')}
          </Link>
          <Suspense fallback={null}>
            <LocaleSwitcher />
          </Suspense>
          <AuthStatus locale={locale} />
        </nav>
      </div>
    </header>
  );
}
