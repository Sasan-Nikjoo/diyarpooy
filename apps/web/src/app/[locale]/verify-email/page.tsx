import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { VerifyEmailForm } from '@/components/auth/verify-email-form';
import { isAppLocale } from '@/lib/locale';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Auth' });
  return { title: `${t('verifyTitle')} — Diyarpooy` };
}

export default async function VerifyEmailPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Auth' });

  return (
    <section className="mx-auto max-w-md space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-ink">{t('verifyTitle')}</h1>
        <p className="text-sm leading-6 text-muted">{t('verifySubtitle')}</p>
      </header>
      <div className="rounded-xl border border-border bg-surface p-6 shadow-sm">
        <VerifyEmailForm />
      </div>
    </section>
  );
}
