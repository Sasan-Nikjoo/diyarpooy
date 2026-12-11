import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AdminMediaManager } from '@/components/admin/admin-media-manager';
import { getAdminMediaList } from '@/lib/admin-server';

export const dynamic = 'force-dynamic';

export default async function AdminMediaPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, media] = await Promise.all([
    getTranslations({ locale, namespace: 'Admin' }),
    getAdminMediaList(),
  ]);

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-ink">{t('media')}</h2>
      <AdminMediaManager items={media.items} />
    </div>
  );
}
