import { MainLayout } from "@frontend/components/Layout";
import { EditorialStory, editorialTopics, topicId } from "@frontend/components/EditorialPosts";
import { posts } from "@frontend/content";

export default function Blog() {
  const sections = editorialTopics
    .map(({ tag, slug }) => ({
      tag,
      slug,
      items: posts.filter((post) => post.tag === tag).sort((a, b) => b.dateISO.localeCompare(a.dateISO)),
    }))
    .filter(({ items }) => items.length > 0);

  return (
    <MainLayout
      pageTitle="Meine Texte — Filipe Ramalho"
      title="Meine Texte."
      description="Essays on machine learning, liberal politics, software, and the public questions behind the systems we build."
    >
      <div className="mt-8 space-y-8 sm:space-y-12">
        {sections.map(({ tag, slug, items }) => {
          const id = topicId(tag);
          const visibleItems = items.slice(0, 3);
          return (
            <section
              key={tag}
              id={id}
              aria-labelledby={`${id}-heading`}
              className="scroll-mt-6 border-t border-ink/15 pt-6 first:border-0 first:pt-0 sm:pt-8"
            >
              <h2 id={`${id}-heading`} className="m-0 font-display text-3xl leading-none sm:text-4xl">
                <a className="group inline-flex items-center gap-2 text-ink no-underline transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" href={`/themen/${slug}`}>
                  {tag}<span aria-hidden="true" className="inline-block text-primary opacity-40 transition-all group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:translate-x-1 group-focus-visible:opacity-100">→</span>
                </a>
              </h2>
              <EditorialStory post={visibleItems[0]} featured compact />
              {visibleItems.length > 1 && (
                <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-6">
                  {visibleItems.slice(1).map((post) => (
                    <EditorialStory key={post.slug} post={post} compact />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </MainLayout>
  );
}
