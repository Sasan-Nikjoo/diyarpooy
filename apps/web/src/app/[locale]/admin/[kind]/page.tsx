import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { getAdminCatalogList } from '@/lib/admin-server';
import {
  itemName,
  itemStatus,
  kindFromPlural,
  pluralForKind,
  type AdminStatus,
} from '@/lib/admin-types';

export const dynamic = 'force-dynamic';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function parseStatus(value: string | undefined): AdminStatus | undefined {
  return value === 'draft' || value === 'published' || value === 'unpublished'
    ? value
    : undefined;
}

function buildHref(
  locale: string,
  plural: string,
  filters: { q?: string; status?: string },
  page: number,
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.status) params.set('status', filters.status);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return `/${locale}/admin/${plural}${query ? `?${query}` : ''}`;
}

export default async function AdminCatalogListPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; kind: string }>;
  searchParams: SearchParams;
}) {
  const { locale, kind: plural } = await params;
  const kind = kindFromPlural(plural);
  if (!kind) {
    notFound();
  }
  setRequestLocale(locale);

  const query = await searchParams;
  const q = first(query.q)?.trim() || undefined;
  const status = parseStatus(first(query.status));
  const page = Math.max(1, Number(first(query.page) ?? 1) || 1);
  const pageSize = 20;

  const [t, list] = await Promise.all([
    getTranslations({ locale, namespace: 'Admin' }),
    getAdminCatalogList({ kind, status, q, page, pageSize }),
  ]);

  const pageCount = Math.max(1, Math.ceil(list.total / pageSize));
  const pluralPath = pluralForKind(kind);
  const kindLabel =
    kind === 'destination' ? t('destinations') : kind === 'category' ? t('categories') : t('places');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-xl font-bold text-ink">{kindLabel}</h2>
        <Link
          href={`/${locale}/admin/${pluralPath}/new`}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory"
        >
          {t('newRecord')}
        </Link>
      </div>

      <form
        action={`/${locale}/admin/${pluralPath}`}
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-surface p-4"
      >
        <div className="space-y-1">
          <label htmlFor="admin-q" className="text-xs font-medium text-muted">
            {t('search')}
          </label>
          <input
            id="admin-q"
            name="q"
            defaultValue={q}
            placeholder={t('searchPlaceholder')}
            className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor="admin-status" className="text-xs font-medium text-muted">
            {t('status')}
          </label>
          <select
            id="admin-status"
            name="status"
            defaultValue={status ?? ''}
            className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-ink"
          >
            <option value="">{t('allStatuses')}</option>
            <option value="draft">{t('draftStatus')}</option>
            <option value="published">{t('publishedStatus')}</option>
            <option value="unpublished">{t('unpublishedStatus')}</option>
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory">
          {t('search')}
        </button>
      </form>

      {list.items.length === 0 ? (
        <p className="rounded-xl border border-border bg-surface p-5 text-sm text-muted">
          {t('noItems')}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface">
          <table className="min-w-full text-sm">
            <thead className="bg-sand/50 text-start">
              <tr>
                <th className="px-4 py-3 text-start font-medium">{t('name')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('slug')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('status')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('revision')}</th>
                <th className="px-4 py-3 text-start font-medium">{t('edit')}</th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((item) => {
                const statusValue = itemStatus(item);
                return (
                  <tr key={item.id} className="border-t border-border">
                    <td className="px-4 py-3 font-medium text-ink">{itemName(item, locale)}</td>
                    <td className="px-4 py-3 text-muted" dir="ltr">
                      {item.slug}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-sand px-2 py-1 text-xs text-ink">
                        {statusValue === 'published'
                          ? t('publishedStatus')
                          : statusValue === 'draft'
                            ? t('draftStatus')
                            : t('unpublishedStatus')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted">{item.revision}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/${locale}/admin/${pluralPath}/${item.id}`}
                        className="text-teal underline"
                      >
                        {t('edit')}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 ? (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-4">
          {page > 1 ? (
            <Link
              href={buildHref(locale, pluralPath, { q, status }, page - 1)}
              className="rounded-lg border border-border px-3 py-2 text-sm"
            >
              {t('previous')}
            </Link>
          ) : null}
          <span className="text-sm text-muted">
            {page} / {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={buildHref(locale, pluralPath, { q, status }, page + 1)}
              className="rounded-lg border border-border px-3 py-2 text-sm"
            >
              {t('next')}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
