import type { GetStaticData } from "minista/types";
import { MainLayout } from "@frontend/components/Layout";
import { EditorialStory, editorialTopics, getEditorialTopic } from "@frontend/components/EditorialPosts";
import { posts } from "@frontend/content";

export const getStaticData: GetStaticData = async () => {
  return editorialTopics.map((topic) => ({
    paths: { topic: topic.slug },
    props: { topic: topic.slug },
  }));
};

export default function BlogTopic({ topic: slug }: { topic: string }) {
  const topic = getEditorialTopic(slug)!;

  const items = posts.filter((post) => post.tag === topic.tag).sort((a, b) => b.dateISO.localeCompare(a.dateISO));

  return (
    <MainLayout
      backLinks={[{ href: "/blog", label: "Alle Themen" }]}
      pageTitle={`${topic.tag} — Meine Texte`}
      description={topic.description}
      title={`${topic.tag}.`}
    >
      <EditorialStory post={items[0]} featured headingLevel="h2" compact />
      {items.length > 1 && (
        <div className="mt-4 space-y-4 sm:mt-6 sm:space-y-6">
          {items.slice(1).map((post) => (
            <EditorialStory key={post.slug} post={post} headingLevel="h2" compact />
          ))}
        </div>
      )}
    </MainLayout>
  );
}
