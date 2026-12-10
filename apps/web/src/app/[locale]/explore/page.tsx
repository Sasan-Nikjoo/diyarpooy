import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PlaceCard } from '@/components/place-card';
import { fetchCategories, fetchDestinations, fetchPlaces } from '@/lib/api';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function buildHref(
  locale: string,
  filters: { q?: string; destination?: string; category?: string },
  page: number,
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.destination) params.set('destination', filters.destination);
  if (filters.category) params.set('category', filters.category);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return `/${locale}/explore${query ? `?${query}` : ''}`;
}

export default async function ExplorePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const query = await searchParams;

  const q = first(query.q)?.trim() || undefined;
  const destination = first(query.destination)?.trim() || undefined;
  const category = first(query.category)?.trim() || undefined;
  const page = Math.max(1, Number(first(query.page) ?? 1) || 1);

  const [t, homeT, destinations, categories, places] = await Promise.all([
    getTranslations({ locale, namespace: 'Catalog' }),
    getTranslations({ locale, namespace: 'Home' }),
    fetchDestinations(locale),
    fetchCategories(locale),
    fetchPlaces(locale, { q, destinationSlug: destination, categorySlug: category, page }),
  ]);

  const pageCount = Math.max(1, Math.ceil(places.total / places.pageSize));
  const filters = { q, destination, category };

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-ink">{t('searchResults')}</h1>
        <p className="text-muted">{homeT('placesCount', { count: places.total })}</p>
      </header>

      <form
        action={`/${locale}/explore`}
        method="get"
        role="search"
        className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="space-y-1">
          <label htmlFor="q" className="text-sm font-medium text-ink">
            {t('searchResults')}
          </label>
          <input
            id="q"
            name="q"
            type="search"
            maxLength={100}
            defaultValue={q}
            className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="destination" className="text-sm font-medium text-ink">
            {t('filterDestination')}
          </label>
          <select
            id="destination"
            name="destination"
            defaultValue={destination ?? ''}
            className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
          >
            <option value="">{t('allDestinations')}</option>
            {destinations.items.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="category" className="text-sm font-medium text-ink">
            {t('filterCategory')}
          </label>
          <select
            id="category"
            name="category"
            defaultValue={category ?? ''}
            className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
          >
            <option value="">{t('allCategories')}</option>
            {categories.items.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button
            type="submit"
            className="rounded-lg bg-brand px-4 py-2 font-medium text-ivory transition hover:bg-teal"
          >
            {t('applyFilters')}
          </button>
          <Link
            href={`/${locale}/explore`}
            className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink"
          >
            {t('clearFilters')}
          </Link>
        </div>
      </form>

      {places.items.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-6 text-muted">{t('noResults')}</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {places.items.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              locale={locale}
              viewLabel={t('view')}
              demoLabel={homeT('fixture')}
            />
          ))}
        </div>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
          {page > 1 ? (
            <Link
              href={buildHref(locale, filters, page - 1)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-ink"
            >
              {t('previous')}
            </Link>
          ) : null}
          <span className="text-sm text-muted">
            {t('page', { page, pages: pageCount })}
          </span>
          {page < pageCount ? (
            <Link
              href={buildHref(locale, filters, page + 1)}
              className="rounded-lg border border-border px-4 py-2 text-sm text-ink"
            >
              {t('next')}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
