import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { AdminCreateForm } from '@/components/admin/admin-create-form';
import { getAdminCatalogList } from '@/lib/admin-server';
import {
  itemName,
  kindFromPlural,
  type AdminKind,
} from '@/lib/admin-types';

export const dynamic = 'force-dynamic';

async function options(kind: AdminKind, locale: string) {
  const page = await getAdminCatalogList({ kind, pageSize: 50 });
  return page.items.map((item) => ({ id: item.id, name: itemName(item, locale) }));
}

export default async function AdminCreatePage({
  params,
}: {
  params: Promise<{ locale: string; kind: string }>;
}) {
  const { locale, kind: plural } = await params;
  const kind = kindFromPlural(plural);
  if (!kind) {
    notFound();
  }
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'Admin' });
  const [destinations, categories] = await Promise.all([
    kind === 'place' ? options('destination', locale) : Promise.resolve([]),
    kind === 'place' ? options('category', locale) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold text-ink">{t('createTitle')}</h2>
      <AdminCreateForm
        locale={locale}
        kind={kind}
        destinations={destinations}
        categories={categories}
      />
    </div>
  );
}
