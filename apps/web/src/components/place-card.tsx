import Link from 'next/link';
import type { PlaceSummary } from '@diyarpooy/contracts';

type PlaceCardProps = {
  place: PlaceSummary;
  locale: string;
  viewLabel: string;
  demoLabel: string;
};

export function PlaceCard({ place, locale, viewLabel, demoLabel }: PlaceCardProps) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div
        aria-hidden="true"
        className="flex h-36 items-end bg-gradient-to-br from-brand via-teal to-sand p-4"
      >
        <span className="rounded-full bg-ivory/90 px-3 py-1 text-xs font-medium text-brand">
          {place.category?.name ?? demoLabel}
        </span>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="text-lg font-semibold text-ink">{place.name}</h3>
          {place.destination ? (
            <p className="mt-1 text-sm text-muted">{place.destination.name}</p>
          ) : null}
        </div>
        <p className="line-clamp-3 text-sm leading-6 text-muted">{place.description}</p>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            {place.coordinates
              ? `${place.coordinates.lat.toFixed(4)}, ${place.coordinates.lng.toFixed(4)}`
              : demoLabel}
          </span>
          <Link
            href={`/${locale}/places/${place.slug}`}
            className="rounded-lg bg-brand px-3 py-2 text-sm font-medium text-ivory transition hover:bg-teal"
          >
            {viewLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
