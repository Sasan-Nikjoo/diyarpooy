import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DestinationCard } from '@/components/destination-card';
import { PlaceCard } from '@/components/place-card';
import { fetchDestinations, fetchPlaces } from '@/lib/api';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);

  const [t, destinations, places] = await Promise.all([
    getTranslations({ locale, namespace: 'Home' }),
    fetchDestinations(locale),
    fetchPlaces(locale),
  ]);

  const hasFixtureData =
    destinations.items.some((destination) => destination.fixture) ||
    places.items.some((place) => place.fixture);

  return (
    <div className="space-y-14">
      <section className="overflow-hidden rounded-2xl bg-brand px-6 py-14 text-ivory shadow-sm sm:px-10 lg:px-14">
        <div className="max-w-3xl space-y-6">
          <p className="text-sm font-medium tracking-wide text-gold">{t('fixture')}</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
            {t('title')}
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-ivory/85">{t('subtitle')}</p>
          <form action={`/${locale}/explore`} method="get" role="search" className="max-w-xl">
            <label htmlFor="q" className="sr-only">
              {t('searchLabel')}
            </label>
            <div className="flex flex-col gap-2 rounded-xl bg-ivory p-2 sm:flex-row">
              <input
                id="q"
                name="q"
                type="search"
                maxLength={100}
                placeholder={t('searchPlaceholder')}
                className="min-w-0 flex-1 rounded-lg border border-transparent bg-white px-4 py-3 text-ink placeholder:text-muted focus:border-brand focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-teal px-5 py-3 font-medium text-ivory transition hover:bg-brand"
              >
                {t('search')}
              </button>
            </div>
          </form>
        </div>
      </section>

      {hasFixtureData ? (
        <p
          role="status"
          className="rounded-xl border border-gold/60 bg-sand/40 px-4 py-3 text-sm text-ink"
        >
          {t('fixture')} — {t('fixtureNotice')}
        </p>
      ) : null}

      <section id="destinations" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-ink">{t('destinations')}</h2>
          <Link href={`/${locale}/destinations`} className="text-sm font-medium text-teal underline">
            {t('exploreAll')}
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.items.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              locale={locale}
              viewLabel={t('viewDestination')}
              placesLabel={t('placesCount', { count: destination.placeCount })}
            />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl font-bold text-ink">{t('places')}</h2>
          <Link href={`/${locale}/explore`} className="text-sm font-medium text-teal underline">
            {t('exploreAll')}
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {places.items.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              locale={locale}
              viewLabel={t('viewPlace')}
              demoLabel={t('fixture')}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
