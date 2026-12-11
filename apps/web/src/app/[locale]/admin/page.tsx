import Link from 'next/link';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getAdminCatalogList, getAdminMediaList } from '@/lib/admin-server';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, catalog, media] = await Promise.all([
    getTranslations({ locale, namespace: 'Admin' }),
    getAdminCatalogList({ pageSize: 50 }),
    getAdminMediaList(),
  ]);

  const cards = [
    { href: `/${locale}/admin/destinations`, label: t('destinations') },
    { href: `/${locale}/admin/places`, label: t('places') },
    { href: `/${locale}/admin/categories`, label: t('categories') },
    { href: `/${locale}/admin/media`, label: t('media') },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">{t('catalogTotal')}</p>
          <p className="mt-2 text-3xl font-bold text-brand">{catalog.total}</p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">{t('mediaTotal')}</p>
          <p className="mt-2 text-3xl font-bold text-brand">{media.total}</p>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-border bg-surface p-5 font-medium text-ink transition hover:bg-sand"
          >
            {card.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
