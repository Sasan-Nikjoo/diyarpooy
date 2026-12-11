'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { adminErrorMessageKey, createCatalog } from '@/lib/admin-client';
import {
  pluralForKind,
  type AdminKind,
} from '@/lib/admin-types';

type Option = { id: string; name: string };

export function AdminCreateForm({
  locale,
  kind,
  destinations,
  categories,
}: {
  locale: string;
  kind: AdminKind;
  destinations: Option[];
  categories: Option[];
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [slug, setSlug] = useState('');
  const [faName, setFaName] = useState('');
  const [faDescription, setFaDescription] = useState('');
  const [enName, setEnName] = useState('');
  const [enDescription, setEnDescription] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const item = await createCatalog({
        kind,
        slug: slug.trim(),
        ...(kind === 'place' ? { destinationId, categoryId } : {}),
        draft: {
          translations: {
            fa: { name: faName.trim(), description: faDescription.trim() },
            en: { name: enName.trim(), description: enDescription.trim() },
          },
          sources: [],
          media: [],
        },
      });
      router.push(`/${locale}/admin/${pluralForKind(kind)}/${item.id}`);
      router.refresh();
    } catch (caught) {
      setError(t(adminErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-xl border border-border bg-surface p-5">
      <p className="text-sm leading-6 text-muted">{t('createIntro')}</p>

      <div className="space-y-1">
        <label htmlFor="admin-slug" className="text-sm font-medium text-ink">
          {t('slug')}
        </label>
        <input
          id="admin-slug"
          required
          maxLength={100}
          pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
          value={slug}
          onChange={(event) => setSlug(event.target.value)}
          className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
          dir="ltr"
        />
      </div>

      {kind === 'place' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="admin-destination" className="text-sm font-medium text-ink">
              {t('destination')}
            </label>
            <select
              id="admin-destination"
              required
              value={destinationId}
              onChange={(event) => setDestinationId(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
            >
              <option value="">{t('selectDestination')}</option>
              {destinations.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-category" className="text-sm font-medium text-ink">
              {t('category')}
            </label>
            <select
              id="admin-category"
              required
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
            >
              <option value="">{t('selectCategory')}</option>
              {categories.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <fieldset className="space-y-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-sm font-medium text-ink">{t('faFields')}</legend>
          <div className="space-y-1">
            <label htmlFor="admin-fa-name" className="text-xs font-medium text-muted">
              {t('name')}
            </label>
            <input
              id="admin-fa-name"
              required
              maxLength={200}
              value={faName}
              onChange={(event) => setFaName(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-fa-description" className="text-xs font-medium text-muted">
              {t('description')}
            </label>
            <textarea
              id="admin-fa-description"
              required
              rows={5}
              value={faDescription}
              onChange={(event) => setFaDescription(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-lg border border-border p-4">
          <legend className="px-1 text-sm font-medium text-ink">{t('enFields')}</legend>
          <div className="space-y-1">
            <label htmlFor="admin-en-name" className="text-xs font-medium text-muted">
              {t('name')}
            </label>
            <input
              id="admin-en-name"
              required
              maxLength={200}
              value={enName}
              onChange={(event) => setEnName(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="admin-en-description" className="text-xs font-medium text-muted">
              {t('description')}
            </label>
            <textarea
              id="admin-en-description"
              required
              rows={5}
              value={enDescription}
              onChange={(event) => setEnDescription(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
        </fieldset>
      </div>

      {error ? (
        <p role="alert" aria-live="assertive" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {pending ? t('creating') : t('createButton')}
        </button>
        <Link
          href={`/${locale}/admin/${pluralForKind(kind)}`}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink"
        >
          {t('cancel')}
        </Link>
      </div>
    </form>
  );
}
