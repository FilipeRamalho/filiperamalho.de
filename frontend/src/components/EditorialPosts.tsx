import { posts, motions, formatPostDate, type Post, type PostTag, type Motion, type MotionStatus } from "@frontend/content";

export type EditorialTopic = {
  tag: PostTag;
  slug: string;
  description: string;
};

export type EditorialStoryPost = Pick<Post, "slug" | "title" | "description"> & {
  tag: string;
  dateISO?: string;
  state?: string;
};

export type MotionCongress = {
  congress: string;
  slug: string;
  description: string;
};

const topicDefinitions: EditorialTopic[] = [
  { tag: "Politik", slug: "politik", description: "Ideen und Analysen zu Freiheit, Demokratie und politischer Reform." },
  { tag: "Machine Learning", slug: "machine-learning", description: "Modelle, Daten und der praktische Einsatz von Machine Learning." },
  { tag: "Technologie", slug: "technologie", description: "Software, Werkzeuge und die Systeme dahinter." },
  { tag: "Kochen", slug: "kochen", description: "Rezepte, Techniken und Gedanken aus der Küche." },
  { tag: "Physik", slug: "physik", description: "Physik und technische Zusammenhänge." },
];

export const editorialTopics = topicDefinitions.filter(({ tag }) => posts.some((post) => post.tag === tag));

export function getEditorialTopic(slug?: string) {
  return editorialTopics.find((topic) => topic.slug === slug);
}

export function topicId(tag: PostTag) {
  return `topic-${tag.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function congressSlug(congress: string) {
  return congress
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const motionCongresses: MotionCongress[] = Array.from(new Set(motions.map((motion) => motion.congress))).map((congress) => ({
  congress,
  slug: congressSlug(congress),
  description: `Anträge zum ${congress}.`,
}));

export function getMotionCongress(slug?: string) {
  return motionCongresses.find((congress) => congress.slug === slug);
}

export function congressId(congress: string) {
  return `kongress-${congressSlug(congress)}`;
}

const motionStateLabels: Record<MotionStatus, string> = {
  angenommen: "Angenommen",
  abgelehnt: "Abgelehnt",
  eingereicht: "Eingereicht",
  verwiesen: "Verwiesen",
  zurueckverwiesen: "Zurückverwiesen",
};

export function toEditorialMotion(motion: Motion): EditorialStoryPost {
  return {
    slug: motion.slug,
    title: motion.title,
    description: motion.summary,
    tag: motion.topic,
    state: motionStateLabels[motion.status],
  };
}

function PostMeta({ post, compact = false }: { post: EditorialStoryPost; compact?: boolean }) {
  return (
    <p className={`m-0 leading-relaxed text-ink-quiet ${compact ? "text-sm" : "text-xs sm:text-sm"}`}>
      {post.state && <span>{post.state}</span>}
      {post.dateISO && (
        <>
          {post.state ? " · " : null}
          <time dateTime={post.dateISO}>{formatPostDate(post.dateISO)}</time>
        </>
      )}
    </p>
  );
}

export function EditorialLinkRow({ post, linkBase = "/blog" }: { post: EditorialStoryPost; linkBase?: string }) {
  const rowClass = "group grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-ink/15 py-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
  const titleClass = "min-w-0 break-words text-sm font-normal leading-snug text-ink hyphens-none transition-colors group-hover:text-primary sm:text-base";
  const metaClass = "flex items-center gap-2 font-mono text-[11px] leading-none text-ink-quiet";
  const arrowClass = "inline-block text-xs text-primary opacity-40 transition-all group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:translate-x-1 group-focus-visible:opacity-100";

  return (
    <a className={rowClass} href={`${linkBase}/${post.slug}`}>
      <span className={titleClass}>
        {post.title}
      </span>
      <span className={metaClass}>
        {post.dateISO && <time dateTime={post.dateISO}>{formatPostDate(post.dateISO)}</time>}
        <span aria-hidden="true" className={arrowClass}>→</span>
      </span>
    </a>
  );
}

export function EditorialTopicTeaser({
  items,
  topicHref,
  topicLinkLabel,
}: {
  items: EditorialStoryPost[];
  topicHref: string;
  topicLinkLabel: string;
}) {
  return (
    <div className="mt-6">
      <div className="mb-2">
        <h3 className="m-0 font-display text-lg leading-none text-ink">Letzte Texte</h3>
      </div>
      <div className="mt-0">
        {items.map((post) => <article key={post.slug}><EditorialLinkRow post={post} /></article>)}
      </div>
      <a className="group flex w-full items-center justify-between gap-4 pt-4 pb-2 text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-base" href={topicHref}>
        <span className="underline decoration-primary/40 underline-offset-2 transition-colors group-hover:decoration-primary">{topicLinkLabel}</span>
        <span aria-hidden="true" className="inline-block shrink-0 text-primary transition-transform duration-150 group-hover:translate-x-1 group-focus-visible:translate-x-1">→</span>
      </a>
    </div>
  );
}

export function EditorialStory({
  post,
  featured = false,
  headingLevel = "h3",
  showMeta = true,
  showArrow = false,
  compact = false,
  linkBase = "/blog",
}: {
  post: EditorialStoryPost;
  featured?: boolean;
  headingLevel?: "h2" | "h3";
  showMeta?: boolean;
  showArrow?: boolean;
  compact?: boolean;
  linkBase?: string;
}) {
  const Heading = headingLevel;
  const articleClass = featured ? (compact ? "mt-4 sm:mt-6" : "mt-6") : "block";
  const textClass = featured
    ? "flex flex-col items-start gap-3"
    : "flex min-w-0 flex-col items-start gap-2";
  const headingSizeClass = featured
    ? compact
      ? "text-2xl sm:text-3xl"
      : "text-3xl sm:text-5xl"
    : compact
      ? "text-lg sm:text-xl"
      : "text-xl sm:text-3xl";
  const headingWeightClass = !featured && compact ? "font-semibold sm:font-bold" : "font-bold";
  const descriptionClass = featured
    ? compact
      ? "line-clamp-2 text-base sm:line-clamp-none"
      : "text-base sm:text-lg"
    : compact
      ? "hidden"
      : "hidden text-sm sm:block sm:text-base";

  return (
    <article className={articleClass}>
      <div className={textClass}>
        <Heading className={`m-0 break-words font-sans ${headingWeightClass} leading-tight tracking-tight hyphens-none ${headingSizeClass}`}>
          <a className="group text-ink no-underline transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" href={`${linkBase}/${post.slug}`}>
            <span>{post.title}</span>
            {showArrow && (
              <span aria-hidden="true" className="mt-2 inline-block text-lg leading-none text-primary opacity-40 transition-all group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:translate-x-1 group-focus-visible:opacity-100">
                →
              </span>
            )}
          </a>
        </Heading>
        <p className={`m-0 max-w-[68ch] leading-relaxed text-ink-quiet ${descriptionClass}`}>
          {post.description.replace(/\{(.+?)\}/g, "$1")}
        </p>
        {showMeta && <PostMeta post={post} compact={compact} />}
      </div>
    </article>
  );
}
