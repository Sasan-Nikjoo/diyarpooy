import Link from 'next/link';
import type { DestinationSummary } from '@diyarpooy/contracts';

type DestinationCardProps = {
  destination: DestinationSummary;
  locale: string;
  viewLabel: string;
  placesLabel: string;
};

export function DestinationCard({
  destination,
  locale,
  viewLabel,
  placesLabel,
}: DestinationCardProps) {
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div
        aria-hidden="true"
        className="h-28 bg-gradient-to-l from-teal via-brand to-sand"
      />
      <div className="space-y-3 p-5">
        <div>
          <h3 className="text-lg font-semibold text-ink">{destination.name}</h3>
          <p className="mt-1 text-sm text-muted" dir="auto">
            {destination.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted">
            {placesLabel.replace('{count}', String(destination.placeCount))}
          </span>
          <Link
            href={`/${locale}/destinations/${destination.slug}`}
            className="rounded-lg border border-brand px-3 py-2 text-sm font-medium text-brand transition hover:bg-sand"
          >
            {viewLabel}
          </Link>
        </div>
      </div>
    </article>
  );
}
