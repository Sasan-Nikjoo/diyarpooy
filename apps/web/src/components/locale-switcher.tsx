'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useSearchParams } from 'next/navigation';

export function LocaleSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations('Nav');

  const nextLocale = locale === 'fa' ? 'en' : 'fa';
  const segments = pathname.split('/');
  segments[1] = nextLocale;
  const nextPath = segments.join('/') || `/${nextLocale}`;
  const query = searchParams.toString();
  const href = query ? `${nextPath}?${query}` : nextPath;

  return (
    <Link
      href={href}
      hrefLang={nextLocale}
      aria-label={t('language')}
      className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-brand transition hover:bg-sand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      {nextLocale === 'fa' ? 'فارسی' : 'English'}
    </Link>
  );
}
