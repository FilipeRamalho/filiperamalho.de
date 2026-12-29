import { useEffect, useState } from "react";

export interface MetaItem {
  key: string;
  text: string;
  className?: string;
  isByline?: string;
}

export interface ListingItem {
  href?: string;
  title: string;
  dateTime?: string;
  metadata?: MetaItem[];
  description?: string;
  asideHtml?: string;
  contentHtml?: string;
  borderClass?: string;
  hoverClass?: string;
}

type ListingPageProps = {
  items: ListingItem[];
  filters?: Record<string, string>;
  emptyText?: string;
  id?: string;
  limit?: number;
  listClassName?: string;
};

const allFilterValue = "__all";

export default function ListingPage({ items, filters = {}, emptyText, id, limit, listClassName }: ListingPageProps) {
  const visibleItems = limit === undefined ? items : items.slice(0, limit);
  const filterOptions = Object.entries(filters).map(([key, label]) => ({
    key,
    label,
    values: [
      ...new Set(
        visibleItems.flatMap(
          (item) => item.metadata?.filter((meta) => meta.key === key).map((meta) => meta.text) ?? [],
        ),
      ),
    ],
  }));

  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const initial: Record<string, string> = {};

    for (const group of filterOptions) {
      const queryValue = query.get(group.key);
      if (queryValue && (queryValue === allFilterValue || group.values.includes(queryValue))) {
        if (queryValue !== allFilterValue) initial[group.key] = queryValue;
      }
    }
    setActiveFilters(initial);
  }, []);

  const matchesFilters = (item: ListingItem) =>
    Object.entries(activeFilters).every(([key, selected]) => {
      const value = item.asideHtml
        ? undefined
        : item.metadata?.find((meta) => meta.key === key && !meta.isByline)?.text.trim();
      return selected === allFilterValue || value === selected;
    });
  const visibleCount = visibleItems.filter(matchesFilters).length;

  const selectFilter = (group: string, value: string) => {
    const selected = activeFilters[group] ?? allFilterValue;
    if (selected === value || (value === allFilterValue && !activeFilters[group])) return;

    setActiveFilters((current) => {
      const next = { ...current };
      if (value === allFilterValue) delete next[group];
      else next[group] = value;
      return next;
    });
  };

  return (
    <div className="mt-4 grid grid-cols-1 gap-6 sm:mt-6 sm:gap-8" data-listing-page>
      {filterOptions.length > 0 && (
        <section className="space-y-2" aria-label="Filtereinträge">
          {filterOptions.map((group) => (
            <div className="flex flex-wrap items-center gap-2" key={group.key}>
              {group.label && <p className="m-0 text-sm font-semibold text-primary">{group.label}</p>}
              <div className="flex flex-wrap gap-2">
                {[
                  { value: allFilterValue, label: "Alle" },
                  ...group.values.map((value) => ({ value, label: value })),
                ].map((option) => {
                  const count =
                    option.value === allFilterValue
                      ? visibleItems.length
                      : visibleItems.filter((item) =>
                          item.metadata?.some((meta) => meta.key === group.key && meta.text === option.value),
                        ).length;
                  const selected = activeFilters[group.key] ?? allFilterValue;
                  return (
                    <button
                      type="button"
                      data-list-filter-group={group.key}
                      data-list-filter-value={option.value}
                      aria-pressed={selected === option.value}
                      className="group inline-flex min-h-8 cursor-pointer items-center gap-2 border-b-2 border-transparent px-1 text-left text-sm font-medium text-ink-quiet transition-colors hover:text-ink aria-pressed:border-ink aria-pressed:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      key={option.value}
                      onClick={() => selectFilter(group.key, option.value)}
                    >
                      <span>{option.label}</span>
                      <span className="text-xs text-ink-quiet group-aria-pressed:text-current">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}
      <div id={id} className={listClassName ?? "space-y-8 sm:space-y-10"}>
        {visibleItems.map((item, index) => (
          <article
            className={`grid gap-2 md:grid-cols-[150px_minmax(0,1fr)] md:gap-x-4 ${item.borderClass ?? "md:border-l-ink/15"}`}
            data-listing-item
            key={index}
            style={{ display: matchesFilters(item) ? "" : "none" }}
          >
            <aside>
              {item.asideHtml ? (
                <div dangerouslySetInnerHTML={{ __html: item.asideHtml }} />
              ) : (
                item.metadata?.filter((meta) => !meta.isByline).map((meta, metaIndex) =>
                  meta.key === "date" ? (
                    <time
                      className="text-sm leading-relaxed text-ink-quiet"
                      dateTime={item.dateTime}
                      data-list-meta-key={meta.key}
                      key={`${meta.key}-${metaIndex}`}
                    >
                      {meta.text}
                    </time>
                  ) : (
                    <p
                      className={["m-0 mt-1 text-sm", meta.className].filter(Boolean).join(" ")}
                      data-list-meta-key={meta.key}
                      key={`${meta.key}-${metaIndex}`}
                    >
                      {meta.text}
                    </p>
                  ),
                )
              )}
            </aside>

            <div className="min-w-0">
              {item.href ? (
                <a href={item.href} className="group no-underline">
                  <h2
                    className={`m-0 font-sans text-2xl font-bold leading-tight tracking-tight text-ink transition-colors md:text-3xl ${item.hoverClass ?? ""}`}
                  >
                    {item.title}
                  </h2>
                </a>
              ) : (
                <h2 className="m-0 font-sans text-2xl font-bold leading-tight tracking-tight text-ink md:text-3xl">
                  {item.title}
                </h2>
              )}
              {item.metadata?.filter((meta) => meta.isByline).map((meta, metaIndex) => (
                <p className="mt-2 mb-0 text-sm text-ink-quiet" key={`${meta.key}-${metaIndex}`}>
                  {meta.text}
                </p>
              ))}
              {item.contentHtml ? (
                <div className="mt-3 sm:mt-4" dangerouslySetInnerHTML={{ __html: item.contentHtml }} />
              ) : item.description ? (
                <p className="mt-3 mb-0 max-w-[62ch] text-base leading-relaxed text-ink-quiet text-justify hyphens-auto sm:mt-4">
                  {item.description}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
      {emptyText && (
        <div
          data-list-empty
          className={`py-4 text-center text-base text-ink-quiet sm:py-6 ${visibleCount > 0 ? "hidden" : ""}`}
        >
          {emptyText}
        </div>
      )}
    </div>
  );
}
