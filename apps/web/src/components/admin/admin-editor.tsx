'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  adminErrorMessageKey,
  publishCatalog,
  unpublishCatalog,
  updateCatalog,
} from '@/lib/admin-client';
import {
  itemStatus,
  type AdminCatalogItem,
  type AdminDraft,
  type AdminKind,
  type AdminSource,
  type MediaItem,
} from '@/lib/admin-types';

function emptyDraft(): AdminDraft {
  return {
    translations: {
      fa: { name: '', description: '' },
      en: { name: '', description: '' },
    },
    sources: [],
    media: [],
  };
}

export function AdminEditor({
  locale,
  kind,
  item,
  mediaItems,
}: {
  locale: string;
  kind: AdminKind;
  item: AdminCatalogItem;
  mediaItems: MediaItem[];
}) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [draft, setDraft] = useState<AdminDraft>(item.draft ?? item.published ?? emptyDraft());
  const [revision, setRevision] = useState(item.revision);
  const [published, setPublished] = useState(Boolean(item.published));
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [action, setAction] = useState<'save' | 'publish' | 'unpublish' | null>(null);

  function updateTranslation(
    language: 'fa' | 'en',
    field: 'name' | 'description' | 'address' | 'visitingNotes',
    value: string,
  ) {
    setDraft((current) => ({
      ...current,
      translations: {
        ...current.translations,
        [language]: {
          ...current.translations[language],
          [field]: value,
        },
      },
    }));
  }

  function updateSource(index: number, field: keyof AdminSource, value: string) {
    setDraft((current) => ({
      ...current,
      sources: current.sources.map((source, sourceIndex) =>
        sourceIndex === index ? { ...source, [field]: value } : source,
      ),
    }));
  }

  function addSource() {
    setDraft((current) => ({
      ...current,
      sources: [
        ...current.sources,
        { url: '', title: '', checkedAt: new Date().toISOString().slice(0, 10) },
      ],
    }));
  }

  function removeSource(index: number) {
    setDraft((current) => ({
      ...current,
      sources: current.sources.filter((_source, sourceIndex) => sourceIndex !== index),
    }));
  }

  function toggleMedia(media: MediaItem) {
    setDraft((current) => {
      const existing = current.media.find((link) => link.mediaId === media.id);
      if (existing) {
        return {
          ...current,
          media: current.media.filter((link) => link.mediaId !== media.id),
        };
      }
      return {
        ...current,
        media: [
          ...current.media,
          {
            mediaId: media.id,
            position: current.media.length,
            altFa: current.translations.fa.name || media.creator,
            altEn: current.translations.en.name || media.creator,
          },
        ],
      };
    });
  }

  function updateMediaAlt(mediaId: string, field: 'altFa' | 'altEn', value: string) {
    setDraft((current) => ({
      ...current,
      media: current.media.map((link) =>
        link.mediaId === mediaId ? { ...link, [field]: value } : link,
      ),
    }));
  }

  function normalizeDraft(): AdminDraft | null {
    const sources = draft.sources.filter(
      (source) => source.url.trim() || source.title.trim() || source.checkedAt.trim(),
    );
    for (const source of sources) {
      if (!source.url.trim() || !source.title.trim() || !source.checkedAt.trim()) {
        setError(t('invalidInput'));
        return null;
      }
    }
    const media = draft.media.map((link, index) => ({ ...link, position: index }));
    if (media.some((link) => !link.altFa.trim() || !link.altEn.trim())) {
      setError(t('invalidInput'));
      return null;
    }

    const lat = draft.coordinates?.lat;
    const lng = draft.coordinates?.lng;
    return {
      ...draft,
      ...(typeof lat === 'number' && typeof lng === 'number' && Number.isFinite(lat) && Number.isFinite(lng)
        ? { coordinates: { lat, lng } }
        : { coordinates: undefined }),
      sources,
      media,
    };
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeDraft();
    if (!normalized) {
      return;
    }
    setAction('save');
    setError(null);
    setStatus(null);
    try {
      const updated = await updateCatalog(item.id, normalized, revision);
      setDraft(updated.draft ?? normalized);
      setRevision(updated.revision);
      setPublished(Boolean(updated.published));
      setStatus(t('saved'));
      router.refresh();
    } catch (caught) {
      setError(t(adminErrorMessageKey(caught)));
    } finally {
      setAction(null);
    }
  }

  async function handlePublish() {
    if (!window.confirm(t('confirmPublish'))) {
      return;
    }
    setAction('publish');
    setError(null);
    setStatus(null);
    try {
      const updated = await publishCatalog(item.id, revision);
      setDraft(updated.draft ?? draft);
      setRevision(updated.revision);
      setPublished(Boolean(updated.published));
      setStatus(t('published'));
      router.refresh();
    } catch (caught) {
      setError(t(adminErrorMessageKey(caught)));
    } finally {
      setAction(null);
    }
  }

  async function handleUnpublish() {
    if (!window.confirm(t('confirmUnpublish'))) {
      return;
    }
    setAction('unpublish');
    setError(null);
    setStatus(null);
    try {
      const updated = await unpublishCatalog(item.id, revision);
      setDraft(updated.draft ?? draft);
      setRevision(updated.revision);
      setPublished(Boolean(updated.published));
      setStatus(t('unpublished'));
      router.refresh();
    } catch (caught) {
      setError(t(adminErrorMessageKey(caught)));
    } finally {
      setAction(null);
    }
  }

  const statusValue = published ? 'published' : itemStatus(item) === 'unpublished' ? 'unpublished' : 'draft';
  const publicHref =
    kind === 'place'
      ? `/${locale}/places/${item.slug}`
      : kind === 'destination'
        ? `/${locale}/destinations/${item.slug}`
        : null;

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-ink">
            {draft.translations[locale === 'en' ? 'en' : 'fa'].name || item.slug}
          </h2>
          <p className="text-xs text-muted" dir="ltr">
            {item.slug}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-sand px-3 py-1 text-ink">
            {statusValue === 'published'
              ? t('publishedStatus')
              : statusValue === 'draft'
                ? t('draftStatus')
                : t('unpublishedStatus')}
          </span>
          <span className="text-muted">
            {t('revision')}: {revision}
          </span>
          {published && publicHref ? (
            <Link href={publicHref} target="_blank" className="text-teal underline">
              {t('publicPreview')}
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <legend className="px-1 text-sm font-medium text-ink">{t('faFields')}</legend>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-fa-name">
              {t('name')}
            </label>
            <input
              id="edit-fa-name"
              required
              maxLength={200}
              value={draft.translations.fa.name}
              onChange={(event) => updateTranslation('fa', 'name', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-fa-description">
              {t('description')}
            </label>
            <textarea
              id="edit-fa-description"
              required
              rows={6}
              value={draft.translations.fa.description}
              onChange={(event) => updateTranslation('fa', 'description', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-fa-address">
              {t('address')}
            </label>
            <input
              id="edit-fa-address"
              value={draft.translations.fa.address ?? ''}
              onChange={(event) => updateTranslation('fa', 'address', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-fa-notes">
              {t('visitingNotes')}
            </label>
            <textarea
              id="edit-fa-notes"
              rows={3}
              value={draft.translations.fa.visitingNotes ?? ''}
              onChange={(event) => updateTranslation('fa', 'visitingNotes', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="rtl"
            />
          </div>
        </fieldset>

        <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <legend className="px-1 text-sm font-medium text-ink">{t('enFields')}</legend>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-en-name">
              {t('name')}
            </label>
            <input
              id="edit-en-name"
              required
              maxLength={200}
              value={draft.translations.en.name}
              onChange={(event) => updateTranslation('en', 'name', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-en-description">
              {t('description')}
            </label>
            <textarea
              id="edit-en-description"
              required
              rows={6}
              value={draft.translations.en.description}
              onChange={(event) => updateTranslation('en', 'description', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-en-address">
              {t('address')}
            </label>
            <input
              id="edit-en-address"
              value={draft.translations.en.address ?? ''}
              onChange={(event) => updateTranslation('en', 'address', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-en-notes">
              {t('visitingNotes')}
            </label>
            <textarea
              id="edit-en-notes"
              rows={3}
              value={draft.translations.en.visitingNotes ?? ''}
              onChange={(event) => updateTranslation('en', 'visitingNotes', event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
        </fieldset>
      </div>

      <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <legend className="px-1 text-sm font-medium text-ink">{t('coordinates')}</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-lat">
              {t('latitude')}
            </label>
            <input
              id="edit-lat"
              type="number"
              step="any"
              value={draft.coordinates?.lat ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  coordinates: {
                    lat: Number(event.target.value),
                    lng: current.coordinates?.lng ?? 0,
                  },
                }))
              }
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-lng">
              {t('longitude')}
            </label>
            <input
              id="edit-lng"
              type="number"
              step="any"
              value={draft.coordinates?.lng ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  coordinates: {
                    lat: current.coordinates?.lat ?? 0,
                    lng: Number(event.target.value),
                  },
                }))
              }
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-muted" htmlFor="edit-minutes">
              {t('suggestedMinutes')}
            </label>
            <input
              id="edit-minutes"
              type="number"
              min={1}
              max={1440}
              value={draft.suggestedMinutes ?? ''}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  suggestedMinutes: event.target.value ? Number(event.target.value) : undefined,
                }))
              }
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-ink"
              dir="ltr"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <legend className="px-1 text-sm font-medium text-ink">{t('sources')}</legend>
        {draft.sources.length === 0 ? <p className="text-sm text-muted">{t('sourceEmpty')}</p> : null}
        {draft.sources.map((source, index) => (
          <div key={index} className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-2">
            <input
              aria-label={t('sourceUrl')}
              placeholder={t('sourceUrl')}
              value={source.url}
              onChange={(event) => updateSource(index, 'url', event.target.value)}
              className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
              dir="ltr"
            />
            <input
              aria-label={t('sourceTitle')}
              placeholder={t('sourceTitle')}
              value={source.title}
              onChange={(event) => updateSource(index, 'title', event.target.value)}
              className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
            />
            <input
              aria-label={t('checkedAt')}
              placeholder={t('checkedAt')}
              value={source.checkedAt}
              onChange={(event) => updateSource(index, 'checkedAt', event.target.value)}
              className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => removeSource(index)}
              className="justify-self-start rounded-lg border border-error px-3 py-2 text-sm text-error"
            >
              {t('remove')}
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addSource}
          className="rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand"
        >
          {t('addSource')}
        </button>
      </fieldset>

      <fieldset className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <legend className="px-1 text-sm font-medium text-ink">{t('mediaLibrary')}</legend>
        {mediaItems.length === 0 ? <p className="text-sm text-muted">{t('mediaEmpty')}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {mediaItems.map((media) => {
            const selected = draft.media.some((link) => link.mediaId === media.id);
            return (
              <label
                key={media.id}
                className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${
                  selected ? 'border-brand bg-sand/40' : 'border-border'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => toggleMedia(media)}
                  className="mt-1"
                />
                <img
                  src={`/api/v1/admin/media/${media.id}`}
                  alt=""
                  className="h-16 w-24 rounded object-cover"
                />
                <span className="min-w-0 text-xs text-muted">
                  <span className="block truncate text-ink">{media.creator}</span>
                  <span className="block">{media.license}</span>
                  <span className="block" dir="ltr">
                    {media.width}×{media.height}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {draft.media.length > 0 ? (
          <div className="space-y-3 border-t border-border pt-3">
            <h3 className="text-sm font-medium text-ink">{t('selectedMedia')}</h3>
            {draft.media.map((link) => (
              <div key={link.mediaId} className="grid gap-2 sm:grid-cols-2">
                <input
                  aria-label={t('altFa')}
                  placeholder={t('altFa')}
                  value={link.altFa}
                  onChange={(event) => updateMediaAlt(link.mediaId, 'altFa', event.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
                  dir="rtl"
                />
                <input
                  aria-label={t('altEn')}
                  placeholder={t('altEn')}
                  value={link.altEn}
                  onChange={(event) => updateMediaAlt(link.mediaId, 'altEn', event.target.value)}
                  className="rounded-lg border border-border bg-white px-3 py-2 text-sm"
                  dir="ltr"
                />
              </div>
            ))}
          </div>
        ) : null}
      </fieldset>

      {error ? (
        <p role="alert" aria-live="assertive" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
          {error}
        </p>
      ) : null}
      {status ? <p className="rounded-lg bg-teal/10 px-3 py-2 text-sm text-teal">{status}</p> : null}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={action !== null}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {action === 'save' ? t('saving') : t('saveDraft')}
        </button>
        <button
          type="button"
          onClick={handlePublish}
          disabled={action !== null}
          className="rounded-lg bg-teal px-4 py-2 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {action === 'publish' ? t('publishing') : t('publish')}
        </button>
        {published ? (
          <button
            type="button"
            onClick={handleUnpublish}
            disabled={action !== null}
            className="rounded-lg border border-error px-4 py-2 text-sm font-medium text-error disabled:opacity-60"
          >
            {action === 'unpublish' ? t('unpublishing') : t('unpublish')}
          </button>
        ) : null}
        <Link
          href={`/${locale}/admin/${kind === 'destination' ? 'destinations' : kind === 'category' ? 'categories' : 'places'}`}
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-ink"
        >
          {t('cancel')}
        </Link>
      </div>
    </form>
  );
}
