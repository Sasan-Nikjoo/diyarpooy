import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Privacy' });
  return { title: `${t('title')} — Diyarpooy` };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Privacy' });

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-3xl font-bold text-ink">{t('title')}</h1>
      <p className="rounded-xl border border-gold/60 bg-sand/40 p-4 text-sm text-ink">
        {t('intro')}
      </p>
      <section className="space-y-3 text-sm leading-7 text-muted">
        <p>{t('data')}</p>
        <p>{t('retention')}</p>
        <p>{t('contact')}</p>
      </section>
    </article>
  );
}
