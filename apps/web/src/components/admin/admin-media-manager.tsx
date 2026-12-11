'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { adminErrorMessageKey, uploadMedia } from '@/lib/admin-client';
import type { MediaItem } from '@/lib/admin-types';

export function AdminMediaManager({ items }: { items: MediaItem[] }) {
  const t = useTranslations('Admin');
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [creator, setCreator] = useState('');
  const [license, setLicense] = useState('');
  const [attribution, setAttribution] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      return;
    }
    setError(null);
    setStatus(null);
    setPending(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('sourceUrl', sourceUrl.trim());
      formData.append('creator', creator.trim());
      formData.append('license', license.trim());
      formData.append('attribution', attribution.trim());
      await uploadMedia(formData);
      setStatus(t('uploadSuccess'));
      setFile(null);
      setSourceUrl('');
      setCreator('');
      setLicense('');
      setAttribution('');
      router.refresh();
    } catch (caught) {
      setError(t(adminErrorMessageKey(caught)));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-surface p-5">
        <h2 className="text-lg font-semibold text-ink">{t('uploadMedia')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label htmlFor="media-file" className="text-xs font-medium text-muted">
              {t('file')}
            </label>
            <input
              id="media-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              required
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="media-source" className="text-xs font-medium text-muted">
              {t('sourceUrl')}
            </label>
            <input
              id="media-source"
              type="url"
              required
              maxLength={2048}
              value={sourceUrl}
              onChange={(event) => setSourceUrl(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
              dir="ltr"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="media-creator" className="text-xs font-medium text-muted">
              {t('creator')}
            </label>
            <input
              id="media-creator"
              required
              maxLength={200}
              value={creator}
              onChange={(event) => setCreator(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="media-license" className="text-xs font-medium text-muted">
              {t('license')}
            </label>
            <input
              id="media-license"
              required
              maxLength={200}
              value={license}
              onChange={(event) => setLicense(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label htmlFor="media-attribution" className="text-xs font-medium text-muted">
              {t('attribution')}
            </label>
            <input
              id="media-attribution"
              required
              maxLength={500}
              value={attribution}
              onChange={(event) => setAttribution(event.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm"
            />
          </div>
        </div>
        {error ? (
          <p role="alert" className="rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
            {error}
          </p>
        ) : null}
        {status ? <p className="rounded-lg bg-teal/10 px-3 py-2 text-sm text-teal">{status}</p> : null}
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-ivory disabled:opacity-60"
        >
          {pending ? t('saving') : t('upload')}
        </button>
      </form>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">{t('mediaLibrary')}</h2>
        {items.length === 0 ? <p className="text-sm text-muted">{t('mediaEmpty')}</p> : null}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((media) => (
            <article key={media.id} className="overflow-hidden rounded-xl border border-border bg-surface">
              <img
                src={`/api/v1/admin/media/${media.id}`}
                alt={media.creator}
                className="h-40 w-full object-cover"
              />
              <div className="space-y-1 p-3 text-xs text-muted">
                <p className="font-medium text-ink">{media.creator}</p>
                <p>{media.license}</p>
                <p dir="ltr">
                  {media.width}×{media.height} · {Math.round(media.bytes / 1024)} KiB
                </p>
                <p className="break-all" dir="ltr">
                  {media.id}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
