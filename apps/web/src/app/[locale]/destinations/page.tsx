import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DestinationCard } from '@/components/destination-card';
import { fetchDestinations } from '@/lib/api';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const [t, homeT, destinations] = await Promise.all([
    getTranslations({ locale, namespace: 'Catalog' }),
    getTranslations({ locale, namespace: 'Home' }),
    fetchDestinations(locale),
  ]);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold text-ink">{homeT('destinations')}</h1>
        <p className="text-muted">{t('demoNotice')}</p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {destinations.items.map((destination) => (
          <DestinationCard
            key={destination.id}
            destination={destination}
            locale={locale}
            viewLabel={homeT('viewDestination')}
            placesLabel={homeT('placesCount', { count: destination.placeCount })}
          />
        ))}
      </div>
    </div>
  );
}
