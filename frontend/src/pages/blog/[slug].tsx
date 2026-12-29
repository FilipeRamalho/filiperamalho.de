import type { GetStaticData } from "minista/types";
import { MainLayout } from "@frontend/components/Layout";
import LikeButton from "@frontend/components/LikeButton";
import { EditorialLinkRow } from "@frontend/components/EditorialPosts";
import { blogArticleClassName } from "@frontend/styles/article";
import { posts, formatPostDate } from "@frontend/content";

export const getStaticData: GetStaticData = async () => {
  return posts.map((post) => ({
    paths: { slug: post.slug },
    props: { slug: post.slug },
  }));
};

export default function BlogPost({ slug }: { slug: string }) {
  const post = posts.find((entry) => entry.slug === slug)!;

  const Content = post.Component;
  const description = post.description.replace(/[{}]/g, "");
  const relatedPosts = [
    ...posts.filter((candidate) => candidate.tag === post.tag && candidate.slug !== post.slug),
    ...posts.filter((candidate) => candidate.tag !== post.tag && candidate.slug !== post.slug),
  ].slice(0, 3);

  return (
    <MainLayout
      reading
      pageTitle={`${post.title} — Meine Texte`}
      description={description}
      title={post.title}
      backLinks={[{ href: "/blog", label: "Alle Texte" }]}
    >
      <div className="mt-8 pb-8">
        <div className="mb-8 flex flex-wrap items-center gap-4 border-b border-ink/15 pb-4">
          <time className="text-[15px] leading-relaxed text-ink-quiet" dateTime={post.dateISO}>
            {formatPostDate(post.dateISO)}
          </time>
          <div className="ml-auto" onClick={(event) => { event.stopPropagation(); event.preventDefault(); }}>
            <LikeButton slug={post.slug} client:load />
          </div>
        </div>

        <article className={blogArticleClassName}>
          <Content />
        </article>

        {relatedPosts.length > 0 && (
          <nav aria-labelledby="related-posts-heading" className="mt-12">
            <div className="mb-3 border-b border-ink pb-1">
              <h2 id="related-posts-heading" className="m-0 font-display text-2xl leading-none text-ink">Weitere Texte</h2>
            </div>
            <div className="mt-2">
              {relatedPosts.map((related) => (
                <article key={related.slug}><EditorialLinkRow post={related} /></article>
              ))}
            </div>
          </nav>
        )}
      </div>
    </MainLayout>
  );
}
