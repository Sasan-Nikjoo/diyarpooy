import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getMeServer } from '@/lib/auth-server';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const me = await getMeServer();
  if (!me) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations({ locale, namespace: 'Admin' });
  if (me.role !== 'admin') {
    return (
      <section className="mx-auto max-w-2xl space-y-4 rounded-xl border border-border bg-surface p-6">
        <h1 className="text-2xl font-bold text-ink">{t('title')}</h1>
        <p className="text-muted">{t('accessDenied')}</p>
        <Link href={`/${locale}`} className="text-sm font-medium text-teal underline">
          {t('backToSite')}
        </Link>
      </section>
    );
  }

  const links = [
    { href: `/${locale}/admin`, label: t('overview') },
    { href: `/${locale}/admin/destinations`, label: t('destinations') },
    { href: `/${locale}/admin/places`, label: t('places') },
    { href: `/${locale}/admin/categories`, label: t('categories') },
    { href: `/${locale}/admin/media`, label: t('media') },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-4 border-b border-border pb-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">{t('title')}</h1>
            <p className="text-sm text-muted">{t('overviewIntro')}</p>
          </div>
          <Link href={`/${locale}`} className="text-sm font-medium text-teal underline">
            {t('backToSite')}
          </Link>
        </div>
        <nav aria-label="Admin navigation" className="flex flex-wrap gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium text-ink transition hover:bg-sand"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      {children}
    </div>
  );
}
