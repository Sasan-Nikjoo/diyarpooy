type SourceListProps = {
  sources: Array<{ url: string; title: string; checkedAt: string; license?: string }>;
  title: string;
};

export function SourceList({ sources, title }: SourceListProps) {
  if (sources.length === 0) {
    return null;
  }

  return (
    <section aria-labelledby="sources-heading" className="space-y-2">
      <h2 id="sources-heading" className="text-lg font-semibold text-ink">
        {title}
      </h2>
      <ul className="space-y-2 text-sm text-muted">
        {sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="text-teal underline underline-offset-2"
            >
              {source.title}
            </a>
            <span className="mx-2">·</span>
            <span>{source.checkedAt}</span>
            {source.license ? (
              <>
                <span className="mx-2">·</span>
                <span>{source.license}</span>
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
