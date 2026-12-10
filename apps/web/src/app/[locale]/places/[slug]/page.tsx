import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { PlaceDetail } from '@diyarpooy/contracts';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { SourceList } from '@/components/source-list';
import { ApiNotFoundError, fetchPlace } from '@/lib/api';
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
    const place = await fetchPlace(locale, slug);
    return {
      title: `${place.name} — Diyarpooy`,
      description: place.description,
      alternates: {
        canonical: `/${locale}/places/${place.slug}`,
        languages: {
          fa: `/fa/places/${place.slug}`,
          en: `/en/places/${place.slug}`,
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

export default async function PlaceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);

  let place: PlaceDetail;
  try {
    place = await fetchPlace(locale, slug);
  } catch (error) {
    if (error instanceof ApiNotFoundError) {
      notFound();
    }
    throw error;
  }

  const t = await getTranslations({ locale, namespace: 'Catalog' });
  const mapFallback =
    locale === 'fa'
      ? 'نقشه در این نسخهٔ نمایشی فعال نیست؛ مختصات و اطلاعات متنی در دسترس است.'
      : 'The map is not enabled in this demo; coordinates and text information remain available.';

  return (
    <article className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/${locale}/explore`} className="text-teal underline">
          {t('searchResults')}
        </Link>
        <span className="mx-2">/</span>
        <span>{place.name}</span>
      </nav>

      <header className="space-y-4 rounded-2xl bg-brand px-6 py-10 text-ivory sm:px-10">
        <p className="text-sm font-medium text-gold">{t('demoNotice')}</p>
        <h1 className="text-3xl font-bold sm:text-4xl">{place.name}</h1>
        <div className="flex flex-wrap gap-3 text-sm text-ivory/85">
          {place.category ? (
            <span className="rounded-full bg-ivory/10 px-3 py-1">
              {t('category')}: {place.category.name}
            </span>
          ) : null}
          {place.destination ? (
            <Link
              href={`/${locale}/destinations/${place.destination.slug}`}
              className="rounded-full bg-ivory/10 px-3 py-1 underline"
            >
              {t('destination')}: {place.destination.name}
            </Link>
          ) : null}
        </div>
        <p className="max-w-3xl leading-8 text-ivory/85" dir="auto">
          {place.description}
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-8">
          {place.address ? (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-ink">
                {locale === 'fa' ? 'نشانی' : 'Address'}
              </h2>
              <p className="text-muted" dir="auto">
                {place.address}
              </p>
            </section>
          ) : null}

          {place.visitingNotes ? (
            <section className="space-y-2">
              <h2 className="text-lg font-semibold text-ink">
                {locale === 'fa' ? 'نکته‌های بازدید' : 'Visiting notes'}
              </h2>
              <p className="text-muted" dir="auto">
                {place.visitingNotes}
              </p>
            </section>
          ) : null}

          <SourceList sources={place.sources} title={t('sources')} />
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-surface p-5">
          <h2 className="text-lg font-semibold text-ink">{t('coordinates')}</h2>
          {place.coordinates ? (
            <p className="font-mono text-sm text-ink" dir="ltr">
              {place.coordinates.lat.toFixed(6)}, {place.coordinates.lng.toFixed(6)}
            </p>
          ) : (
            <p className="text-sm text-muted">{t('noResults')}</p>
          )}
          <p className="text-sm leading-6 text-muted">{mapFallback}</p>
          <Link
            href={`/${locale}/explore`}
            className="inline-block rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand"
          >
            {t('back')}
          </Link>
        </aside>
      </div>
    </article>
  );
}
