import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { PlaceCard } from '@/components/place-card';
import { ApiNotFoundError, fetchDestination } from '@/lib/api';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isAppLocale(locale)) {
    return {};
  }
  try {
    const destination = await fetchDestination(locale, slug);
    return {
      title: `${destination.name} — Diyarpooy`,
      description: destination.description,
      alternates: {
        canonical: `/${locale}/destinations/${destination.slug}`,
        languages: {
          fa: `/fa/destinations/${destination.slug}`,
          en: `/en/destinations/${destination.slug}`,
        },
      },
    };
  } catch (error) {
    if (error instanceof ApiNotFoundError) {
      return {};
    }
    throw error;
  }
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);

  let destination;
  try {
    destination = await fetchDestination(locale, slug);
  } catch (error) {
    if (error instanceof ApiNotFoundError) {
      notFound();
    }
    throw error;
  }

  const [t, homeT] = await Promise.all([
    getTranslations({ locale, namespace: 'Catalog' }),
    getTranslations({ locale, namespace: 'Home' }),
  ]);

  return (
    <article className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/${locale}/destinations`} className="text-teal underline">
          {homeT('destinations')}
        </Link>
        <span className="mx-2">/</span>
        <span>{destination.name}</span>
      </nav>

      <header className="space-y-4 rounded-2xl bg-brand px-6 py-10 text-ivory sm:px-10">
        <p className="text-sm font-medium text-gold">{homeT('fixture')}</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{destination.name}</h1>
        <p className="max-w-3xl leading-8 text-ivory/85" dir="auto">
          {destination.description}
        </p>
        {destination.coordinates ? (
          <p className="text-sm text-ivory/75">
            {t('coordinates')}: {destination.coordinates.lat.toFixed(4)},{' '}
            {destination.coordinates.lng.toFixed(4)}
          </p>
        ) : null}
      </header>

      <section className="space-y-5">
        <h2 className="text-2xl font-bold text-ink">{homeT('places')}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destination.places.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              locale={locale}
              viewLabel={t('view')}
              demoLabel={homeT('fixture')}
            />
          ))}
        </div>
      </section>
    </article>
  );
}
