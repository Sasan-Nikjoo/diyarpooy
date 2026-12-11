import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { AdminEditor } from '@/components/admin/admin-editor';
import { AdminServerError, getAdminItem, getAdminMediaList } from '@/lib/admin-server';
import { kindFromPlural } from '@/lib/admin-types';

export const dynamic = 'force-dynamic';

export default async function AdminEditPage({
  params,
}: {
  params: Promise<{ locale: string; kind: string; id: string }>;
}) {
  const { locale, kind: plural, id } = await params;
  const kind = kindFromPlural(plural);
  if (!kind) {
    notFound();
  }
  setRequestLocale(locale);

  try {
    const [item, media] = await Promise.all([getAdminItem(id), getAdminMediaList()]);
    if (item.kind !== kind) {
      notFound();
    }
    return (
      <AdminEditor locale={locale} kind={kind} item={item} mediaItems={media.items} />
    );
  } catch (error) {
    if (error instanceof AdminServerError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}
