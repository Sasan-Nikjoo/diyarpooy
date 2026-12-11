import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export async function Footer({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'Footer' });

  return (
    <footer className="mt-16 border-t border-border bg-sand/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>{t('note')}</p>
        <div className="flex items-center gap-4">
          <Link href={`/${locale}/privacy`} className="text-teal underline">
            {t('privacy')}
          </Link>
          <p>Diyarpooy / دیارپوی</p>
        </div>
      </div>
    </footer>
  );
}
